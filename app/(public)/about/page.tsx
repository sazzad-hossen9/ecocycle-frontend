import { Shield, Truck, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us — EcoCycle",
};

const ROLES = [
  {
    title: "Customer",
    description:
      "Requests waste pickup across active categories and service areas, reviews actual collected weights and verified fees, pays securely via SSLCommerz, and tracks recycling outcomes.",
    icon: User,
  },
  {
    title: "Operator",
    description:
      "Schedules assigned pickups, records actual collected waste quantities with optional proof images, sorts waste into recyclable and non-recyclable portions, and completes processing.",
    icon: Truck,
  },
  {
    title: "Admin",
    description:
      "Manages waste categories, pricing per kilogram, service areas, recycling centers, Operator accounts, request approvals, and verified operational analytics.",
    icon: Shield,
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-20 sm:px-6 lg:py-24">
      <header className="max-w-3xl space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          About the platform
        </p>
        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--foreground)] sm:text-5xl">
          About{" "}
          <span className="font-serif-display font-normal italic text-[var(--primary)]">
            EcoCycle
          </span>
        </h1>
        <p className="text-lg leading-relaxed text-[var(--muted-foreground)]">
          EcoCycle is a smart waste collection and recycling platform built to
          make doorstep pickups straightforward, keep weighing and pricing
          transparent, and give households and businesses clear visibility into
          how collected materials are sorted.
        </p>
      </header>

      <section className="mt-16 space-y-7">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Three coordinated roles
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {ROLES.map((role, idx) => {
            const Icon = role.icon;
            const tints = [
              "bg-[var(--muted)] text-[var(--primary)]",
              "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
              "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
            ];
            return (
              <div
                key={role.title}
                className="flex h-full flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${tints[idx % tints.length]}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  {role.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {role.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-7">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Ready to inspect accepted materials?
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Browse active waste categories and current per-kilogram pricing.
          </p>
        </div>
        <Link href="/waste-categories">
          <Button variant="secondary">Browse Categories</Button>
        </Link>
      </section>
    </main>
  );
}
