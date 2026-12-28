"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Building2, ShieldCheck, Tag } from "lucide-react";
import Image from "next/image";

const HERO_PHOTO_URL =
  "https://res.cloudinary.com/dlip3ev2/image/upload/v1798476254/ecocycle/site/hero-recycling.jpg";

interface HeroMediaProps {
  minRateBdt?: string | null;
  centersCount?: number | null;
}

export function HeroMedia({ minRateBdt, centersCount }: HeroMediaProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative pt-4 sm:pt-6">
      {/* Subtle animated eco-themed orbital accent behind hero photo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        fill="none"
        className="animate-eco-orbit pointer-events-none absolute -right-12 -top-10 hidden h-[360px] w-[360px] opacity-40 dark:opacity-30 sm:block"
      >
        <circle
          cx="210"
          cy="210"
          r="190"
          stroke="var(--primary)"
          strokeWidth="1.2"
          strokeDasharray="10 14"
        />
        <circle
          cx="210"
          cy="210"
          r="148"
          stroke="var(--accent)"
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <circle cx="210" cy="20" r="6" fill="var(--secondary)" />
        <circle cx="358" cy="210" r="4.5" fill="var(--accent)" />
      </svg>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--muted)] shadow-[0_28px_70px_-32px_rgba(13,31,23,0.42)] dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.78)]">
        <Image
          src={HERO_PHOTO_URL}
          alt="Volunteers sorting clean plastic and glass recyclables outdoors"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 52vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#081510]/65 via-[#081510]/15 to-transparent"
        />

        {/* Top-right live partner centers chip (real data only) */}
        {typeof centersCount === "number" && centersCount > 0 && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.34, ease: "easeOut" }}
            className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#081510]/80 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md"
          >
            <Building2
              className="h-3.5 w-3.5 text-[#2dd4bf]"
              aria-hidden="true"
            />
            <span className="tabular-nums">{centersCount}</span>
            <span className="font-medium text-white/85">
              {centersCount === 1 ? "recycling center" : "recycling centers"}
            </span>
          </motion.div>
        )}

        {/* Bottom-right live minimum category rate chip (computed from DB) */}
        {minRateBdt && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.46, ease: "easeOut" }}
            className="absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-[var(--secondary)] px-3.5 py-1.5 text-xs font-bold text-[var(--secondary-foreground)] shadow-lg sm:inline-flex"
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            From BDT {minRateBdt}/kg
          </motion.div>
        )}
      </div>

      {/* Overlapping verified weighing card */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.28, ease: "easeOut" }}
        className="animate-eco-drift mt-4 flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-[0_18px_38px_-18px_rgba(13,31,23,0.3)] dark:shadow-[0_18px_38px_-16px_rgba(0,0,0,0.72)] sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:max-w-xs"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold leading-snug text-[var(--foreground)]">
            Verified pickup weighing
          </p>
          <p className="text-xs leading-snug text-[var(--muted-foreground)]">
            Pay strictly for actual kg collected
          </p>
        </div>
      </motion.div>
    </div>
  );
}
