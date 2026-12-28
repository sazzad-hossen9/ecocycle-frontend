"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CatalogEmptyState } from "@/components/site/catalog-empty-state";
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
  const prefersReduced = useReducedMotion();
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
          <CatalogEmptyState
            title={
              categories.length === 0
                ? "No active waste categories available yet"
                : "No categories match your search"
            }
            description={
              categories.length === 0
                ? "Active categories created in the Admin Dashboard appear here automatically. Ask EcoCycle AI about preparing recyclables in the meantime."
                : `We couldn't find any active category matching "${query.trim()}". Try a simpler material name like plastic, paper, glass, or metal.`
            }
            isFiltered={categories.length > 0 && query.trim().length > 0}
            onClearSearch={() => setQuery("")}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cat, index) => (
              <motion.article
                key={cat.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={prefersReduced ? undefined : { y: -5 }}
                transition={{
                  duration: 0.32,
                  delay: prefersReduced ? 0 : Math.min(index * 0.04, 0.25),
                  ease: "easeOut",
                }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--primary)] hover:shadow-[0_18px_36px_-22px_rgba(12,107,71,0.32)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--muted)]">
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-[var(--surface)]/92 px-3 py-1 text-xs font-bold tabular-nums text-[var(--primary)] shadow-sm backdrop-blur-sm">
                    BDT {cat.pricePerKgBdt}/kg
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-[var(--foreground)]">
                      {cat.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {cat.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.acceptedExamples.slice(0, 4).map((ex) => (
                        <span
                          key={ex}
                          className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--foreground)]"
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
                      <Button variant="secondary" size="sm">
                        Request Pickup
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.article>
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
