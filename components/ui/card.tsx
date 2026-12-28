import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_2px_12px_-6px_rgba(13,31,23,0.12)] transition-colors dark:shadow-none",
        className
      )}
      {...props}
    />
  );
}
