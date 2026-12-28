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
    <main className="mx-auto max-w-5xl px-5 py-16 sm:px-6 lg:py-20">
      <header className="max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
          About EcoCycle
        </h1>
        <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
          EcoCycle is a smart waste collection and recycling platform built to
          make doorstep pickups straightforward, keep weighing and pricing
          transparent, and give households and businesses clear visibility into
          how collected materials are sorted.
        </p>
      </header>

      <section className="mt-14 space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Three coordinated roles
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.title}
                className="flex h-full flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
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

      <section className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white p-7">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Ready to inspect accepted materials?
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Browse active waste categories and current per-kilogram pricing.
          </p>
        </div>
        <Link href="/waste-categories">
          <Button>Browse Categories</Button>
        </Link>
      </section>
    </main>
  );
}
