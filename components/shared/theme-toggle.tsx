"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => undefined;

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function ThemeToggle({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "row";
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();
  const prefersReduced = useReducedMotion();

  const isDark = mounted && resolvedTheme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  if (variant === "row") {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2",
          className
        )}
      >
        <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[var(--foreground)]">
          {isDark ? (
            <Moon className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
          )}
          Theme
        </span>
        <div
          className="flex shrink-0 items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5"
          role="group"
          aria-label="Color theme"
        >
          <button
            type="button"
            onClick={() => setTheme("light")}
            aria-pressed={!isDark}
            className={cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
              !isDark
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            <Sun className="h-3 w-3" aria-hidden="true" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            aria-pressed={isDark}
            className={cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
              isDark
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            <Moon className="h-3 w-3" aria-hidden="true" />
            Dark
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mounted ? (isDark ? "dark" : "light") : "pending"}
          initial={
            prefersReduced
              ? false
              : { opacity: 0, rotate: -45, scale: 0.7 }
          }
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, rotate: 45, scale: 0.7 }
          }
          transition={{ duration: prefersReduced ? 0 : 0.16, ease: "easeOut" }}
          className="inline-flex"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
