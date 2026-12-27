import Link from "next/link";
import { Recycle } from "lucide-react";
import type { ReactNode } from "react";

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
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0e3f2d] px-12 py-12 text-[#f1f7f3] lg:col-span-5 lg:flex">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2.5 text-lg font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Recycle className="h-5 w-5" aria-hidden="true" />
          </span>
          EcoCycle
        </Link>

        <div className="max-w-sm space-y-5">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Scheduled pickups, verified weights, transparent recycling.
          </h2>
          <p className="text-sm leading-relaxed text-[#cce0d5]">
            Sign in to request waste collection, follow every pickup step from
            approval to sorting, and keep recyclable materials out of landfills.
          </p>
        </div>

        <p className="text-xs text-[#9ec0ae]">
          Smart Waste Collection &amp; Recycling Platform
        </p>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-7">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[var(--foreground)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <Recycle className="h-4 w-4" aria-hidden="true" />
            </span>
            EcoCycle
          </Link>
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
