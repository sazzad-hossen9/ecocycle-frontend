import Link from "next/link";
import type { ReactNode } from "react";
import { EcoCycleLogo } from "@/components/shared/ecocycle-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[var(--background)] lg:grid lg:grid-cols-12">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-[var(--sidebar-bg)] px-12 py-12 text-[#f1f7f3] lg:col-span-5 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_15%_15%,rgba(34,197,94,0.16),transparent_65%),radial-gradient(50%_50%_at_90%_85%,rgba(245,158,11,0.12),transparent_65%)]"
        />
        <Link
          href="/"
          className="relative inline-flex w-fit items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <EcoCycleLogo size="md" tone="light" />
        </Link>

        <div className="relative max-w-sm space-y-5">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Scheduled pickups,{" "}
            <span className="font-serif-display font-normal italic text-[#f59e0b]">
              verified weights
            </span>
            , transparent recycling.
          </h2>
          <p className="text-sm leading-relaxed text-[#cce0d5]">
            Sign in to request waste collection, follow every pickup step from
            approval to sorting, and keep recyclable materials out of landfills.
          </p>
        </div>

        <p className="relative text-xs text-[#9ec0ae]">
          Smart Waste Collection &amp; Recycling Platform
        </p>
      </aside>

      <main className="relative flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-7">
        <div className="absolute right-5 top-5 hidden lg:block">
          <ThemeToggle />
        </div>
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center">
            <EcoCycleLogo size="sm" />
          </Link>
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md space-y-7">
          <header className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              {description}
            </p>
          </header>

          {children}

          <div className="text-sm text-[var(--muted-foreground)]">{footer}</div>
        </div>
      </main>
    </div>
  );
}
