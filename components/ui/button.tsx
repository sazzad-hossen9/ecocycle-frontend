import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[15px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_2px_10px_-3px_rgba(12,107,71,0.45)] hover:bg-[var(--primary-hover)] hover:-translate-y-[1px]",
        secondary:
          "bg-[var(--secondary)] text-[var(--secondary-foreground)] shadow-[0_4px_14px_-4px_rgba(217,119,6,0.5)] hover:bg-[var(--secondary-hover)] hover:-translate-y-[1px]",
        accent:
          "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_2px_10px_-3px_rgba(15,118,110,0.45)] hover:opacity-92 hover:-translate-y-[1px]",
        outline:
          "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--muted)]",
        ghost:
          "text-[var(--foreground)] hover:bg-[var(--muted)]",
        danger:
          "bg-[var(--danger)] text-white hover:opacity-90",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9.5 px-4 text-sm",
        lg: "h-13 px-7 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
