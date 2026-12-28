"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Star, Tag } from "lucide-react";
import Image from "next/image";

const HERO_PHOTO_URL =
  "https://res.cloudinary.com/dlip3ev2/image/upload/v1798476254/ecocycle/site/hero-recycling.jpg";

export function HeroMedia() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative pt-4 sm:pt-6">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--muted)] shadow-[0_28px_70px_-32px_rgba(13,31,23,0.4)] dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.75)]">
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

        {/* Top-right live rating chip */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
          className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#081510]/78 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md"
        >
          <Star
            className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]"
            aria-hidden="true"
          />
          <span className="tabular-nums">4.9/5</span>
          <span className="font-medium text-white/75">Dhaka rating</span>
        </motion.div>

        {/* Bottom-right rate highlight */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.48, ease: "easeOut" }}
          className="absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-[var(--secondary)] px-3.5 py-1.5 text-xs font-bold text-[var(--secondary-foreground)] shadow-lg sm:inline-flex"
        >
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          From BDT 12/kg
        </motion.div>
      </div>

      {/* Overlapping verified weighing card */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.3, ease: "easeOut" }}
        className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-[0_18px_38px_-18px_rgba(13,31,23,0.3)] dark:shadow-[0_18px_38px_-16px_rgba(0,0,0,0.7)] sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:max-w-xs"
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
