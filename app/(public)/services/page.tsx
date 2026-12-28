"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePickupHref } from "@/components/site/category-detail-modal";
import { Button } from "@/components/ui/button";
import { publicCatalogApi, type PublicCategory } from "@/lib/api/public";

/**
 * Services page strictly uses active MongoDB Waste Categories as its single
 * source of truth (per Assignment 10 Section 4.2 — no separate services CRUD).
 */
export default function ServicesPage() {
  const pickupHref = usePickupHref();
  const prefersReduced = useReducedMotion();
  const [services, setServices] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadServices = () => {
    setLoading(true);
    setError(null);
    publicCatalogApi
      .getCategories()
      .then((res) => setServices(res.data))
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Could not load services."
        )
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    publicCatalogApi
      .getCategories()
      .then((res) => {
        if (active) setServices(res.data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load services."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
      <header className="max-w-2xl space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          Doorstep pickup menu
        </p>
        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--foreground)] sm:text-5xl">
          Our collection{" "}
          <span className="font-serif-display font-normal italic text-[var(--primary)]">
            services
          </span>
        </h1>
        <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
          Every pickup service is powered directly by active waste categories
          configured by the Admin. Request one or multiple categories in a
          single scheduled visit.
        </p>
      </header>

      <div className="mt-12">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] p-6 text-sm text-[var(--danger)]">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={loadServices}>
              Try again
            </Button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
            <p className="text-base font-medium text-[var(--foreground)]">
              No active collection services published yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              Services appear here automatically as soon as active waste
              categories are added from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <motion.article
                key={service.id}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.35),
                  ease: "easeOut",
                }}
                whileHover={prefersReduced ? undefined : { y: -3 }}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(17,33,25,0.03)] transition-colors hover:border-[var(--primary)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--muted)]">
                  <Image
                    src={service.imageUrl}
                    alt={service.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-[var(--surface)]/92 px-3 py-1 text-xs font-bold tabular-nums text-[var(--primary)] shadow-sm backdrop-blur-sm">
                    BDT {service.pricePerKgBdt}/kg
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-2">
                    <h2 className="text-lg font-bold text-[var(--foreground)]">
                      {service.name} Collection
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {service.description}
                    </p>
                  </div>
                  <Link href={pickupHref} className="w-fit">
                    <Button variant="secondary" size="sm">
                      Request Pickup
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
