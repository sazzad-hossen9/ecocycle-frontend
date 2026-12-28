"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CategoryDetailModal,
  usePickupHref,
} from "@/components/site/category-detail-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicCatalogApi, type PublicCategory } from "@/lib/api/public";

function WasteCategoriesContent() {
  const searchParams = useSearchParams();
  const pickupHref = usePickupHref();
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PublicCategory | null>(null);

  const loadCategories = () => {
    setLoading(true);
    setError(null);
    publicCatalogApi
      .getCategories()
      .then((res) => setCategories(res.data))
      .catch((err: unknown) =>
        setError(
          err instanceof Error
            ? err.message
            : "Could not load waste categories."
        )
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    const requestedSlug = searchParams.get("selected");
    publicCatalogApi
      .getCategories()
      .then((res) => {
        if (!active) return;
        setCategories(res.data);
        if (requestedSlug) {
          const match = res.data.find((c) => c.slug === requestedSlug);
          if (match) setSelected(match);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load waste categories."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.acceptedExamples.some((ex) => ex.toLowerCase().includes(q))
    );
  }, [categories, query]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
            Accepted materials
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--foreground)] sm:text-5xl">
            Waste{" "}
            <span className="font-serif-display font-normal italic text-[var(--primary)]">
              categories
            </span>
          </h1>
          <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Active categories fetched live from MongoDB. Inspect accepted items
            and pricing per kilogram before submitting a pickup request.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories or items..."
            className="pl-9"
            aria-label="Search active waste categories"
          />
        </div>
      </header>

      <div className="mt-10">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 animate-pulse rounded-2xl border border-[var(--border)] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] p-6 text-sm text-[var(--danger)]">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={loadCategories}>
              Try again
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-[var(--foreground)]">
              {categories.length === 0
                ? "No active waste categories available yet"
                : "No categories match your search"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              {categories.length === 0
                ? "Active categories created in the Admin Dashboard appear here automatically."
                : "Try a different keyword or clear the search box."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cat) => (
              <article
                key={cat.id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--muted)]">
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-semibold text-[var(--foreground)]">
                        {cat.name}
                      </h2>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--primary)]">
                        BDT {cat.pricePerKgBdt}/kg
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {cat.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.acceptedExamples.slice(0, 4).map((ex) => (
                        <span
                          key={ex}
                          className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs text-[var(--foreground)]"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(cat)}
                    >
                      Details
                    </Button>
                    <Link href={pickupHref}>
                      <Button size="sm">Request Pickup</Button>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <CategoryDetailModal
        category={selected}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}

export default function WasteCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
          <div className="h-64 animate-pulse rounded-2xl bg-[var(--muted)]" />
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
