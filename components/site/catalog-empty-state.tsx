"use client";

import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface CatalogEmptyStateProps {
  title: string;
  description: string;
  isFiltered?: boolean;
  onClearSearch?: () => void;
}

export function CatalogEmptyState({
  title,
  description,
  isFiltered = false,
  onClearSearch,
}: CatalogEmptyStateProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.32, ease: "easeOut" }}
      className="relative overflow-hidden rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center sm:px-10 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_50%_0%,rgba(12,107,71,0.06),transparent_70%)] dark:bg-[radial-gradient(45%_55%_at_50%_0%,rgba(34,197,94,0.1),transparent_70%)]"
      />

      <div className="relative mx-auto flex max-w-md flex-col items-center">
        {/* Minimalist eco empty-state illustration */}
        <svg
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
          className="mb-6 h-24 w-28"
        >
          <circle cx="60" cy="48" r="38" fill="var(--surface-soft)" />
          <circle
            cx="60"
            cy="48"
            r="38"
            stroke="var(--border)"
            strokeWidth="1.5"
            strokeDasharray="5 6"
          />
          <rect
            x="38"
            y="42"
            width="44"
            height="30"
            rx="6"
            fill="var(--surface)"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <path
            d="M34 42H86L80 31H40L34 42Z"
            fill="var(--muted)"
            stroke="var(--primary)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M60 62C64.5 60.5 67 56.2 64.8 52C62.8 48.2 58 48 55.2 50.8C53.6 55 55.5 60 60 62Z"
            fill="var(--accent)"
          />
          <path
            d="M56.8 59.5L62.5 53.5"
            stroke="var(--surface)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="84" cy="24" r="4" fill="var(--secondary)" />
          <circle cx="33" cy="28" r="2.5" fill="var(--accent)" opacity="0.7" />
        </svg>

        <h2 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {isFiltered && onClearSearch ? (
            <Button variant="secondary" size="sm" onClick={onClearSearch}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear search
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                window.dispatchEvent(new Event("ecocycle:open-assistant"))
              }
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Ask EcoCycle AI
            </Button>
          )}
          <Link href="/">
            <Button variant="outline" size="sm">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
