import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        active: "bg-[var(--success-surface)] text-[var(--success)]",
        inactive:
          "border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]",
        amber: "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
        teal: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
        danger: "bg-[var(--danger-surface)] text-[var(--danger)]",
        neutral: "bg-[var(--muted)] text-[var(--foreground)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
