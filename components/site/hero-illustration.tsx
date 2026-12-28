"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import Image from "next/image";

const HERO_PHOTO_URL =
  "https://res.cloudinary.com/dlip3ev2/image/upload/v1798476254/ecocycle/site/hero-recycling.jpg";

export function HeroMedia() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--muted)] shadow-[0_24px_60px_-28px_rgba(13,31,23,0.32)]">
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
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0d1f17]/45 to-transparent"
        />
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.3, ease: "easeOut" }}
        className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-white px-5 py-4 shadow-[0_14px_34px_-18px_rgba(13,31,23,0.28)] sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:max-w-xs"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold leading-snug text-[var(--foreground)]">
            Verified pickup weighing
          </p>
          <p className="text-sm leading-snug text-[var(--muted-foreground)]">
            Pay strictly for actual kg collected
          </p>
        </div>
      </motion.div>
    </div>
  );
}
