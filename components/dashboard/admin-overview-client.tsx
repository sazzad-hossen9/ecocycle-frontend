"use client";

import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  FlaskConical,
  FolderTree,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminAnalyticsCharts } from "@/components/dashboard/admin-analytics-charts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  adminAnalyticsApi,
  type AdminAnalyticsOverview,
} from "@/lib/api/analytics";

const MODULES = [
  {
    href: "/admin/requests",
    title: "Collection requests",
    description:
      "Review requests, approve and assign active Operators, reassign before collection, reject, or cancel.",
    icon: ClipboardList,
  },
  {
    href: "/admin/payments",
    title: "Payments & revenue",
    description:
      "Audit SSLCommerz Live and Sandbox transactions, verification logs, and LIVE-only revenue totals.",
    icon: CreditCard,
  },
  {
    href: "/admin/categories",
    title: "Waste categories",
    description:
      "Manage active waste categories, accepted examples, BDT/kg rates, and Cloudinary images.",
    icon: FolderTree,
  },
  {
    href: "/admin/operators",
    title: "Operators",
    description:
      "Provision Operator accounts, inspect assigned pickups and collected weight, or deactivate accounts.",
    icon: Users,
  },
  {
    href: "/admin/areas",
    title: "Service areas",
    description:
      "Configure cities and neighborhoods eligible for doorstep collection requests.",
    icon: MapPin,
  },
  {
    href: "/admin/recycling-centers",
    title: "Recycling centers",
    description:
      "Maintain active partner recycling centers and which waste categories they accept.",
    icon: Building2,
  },
];

export function AdminOverviewClient() {
  const [months, setMonths] = useState<6 | 12>(6);
  const [overview, setOverview] = useState<AdminAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    adminAnalyticsApi
      .getOverview(months)
      .then((res) => {
        if (!active) return;
        setOverview(res.overview);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load Admin analytics."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [months, reloadTick]);

  const kpis = overview
    ? [
        {
          label: "Total Customers",
          value: String(overview.kpis.totalCustomers),
          icon: Users,
        },
        {
          label: "Total Operators",
          value: String(overview.kpis.totalOperators),
          icon: UserCheck,
        },
        {
          label: "Total Requests",
          value: String(overview.kpis.totalRequests),
          icon: ClipboardList,
        },
        {
          label: "Pending Requests",
          value: String(overview.kpis.pendingRequests),
          icon: Clock3,
        },
        {
          label: "Scheduled Pickups",
          value: String(overview.kpis.scheduledPickups),
          icon: CalendarClock,
        },
        {
          label: "Completed Requests",
          value: String(overview.kpis.completedRequests),
          icon: CheckCircle2,
        },
        {
          label: "Total Waste Collected",
          value: `${overview.kpis.totalWasteCollectedKg} kg`,
          icon: Scale,
        },
        {
          label: "Total Recycled Waste",
          value: `${overview.kpis.totalRecycledWasteKg} kg`,
          icon: Recycle,
        },
        {
          label: "Total Revenue (LIVE)",
          value: `BDT ${overview.kpis.actualRevenueBdt}`,
          icon: ShieldCheck,
        },
      ]
    : [];

  return (
    <div className="min-w-0 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            Live platform KPIs and MongoDB aggregations built from actual
            collection, recycling, and verified LIVE SSLCommerz payment records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={months === 6 ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (months !== 6) {
                setLoading(true);
                setMonths(6);
              }
            }}
          >
            6 months
          </Button>
          <Button
            variant={months === 12 ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (months !== 12) {
                setLoading(true);
                setMonths(12);
              }
            }}
          >
            12 months
          </Button>
        </div>
      </header>

      {error && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-[var(--danger)]/30 bg-[var(--danger-surface)] p-4 text-sm text-[var(--danger)]">
          <span>{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              setReloadTick((t) => t + 1);
            }}
          >
            Retry
          </Button>
        </Card>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <Card key={idx} className="space-y-3 p-5">
              <div className="h-4 w-28 animate-pulse rounded bg-[var(--muted)]" />
              <div className="h-8 w-24 animate-pulse rounded bg-[var(--muted)]" />
            </Card>
          ))}
        </div>
      ) : overview ? (
        <>
          <section
            aria-label="Platform summary metrics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.label}
                  className="flex items-start justify-between p-5"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--muted-foreground)]">
                      {item.label}
                    </p>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
                      {item.value}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </Card>
              );
            })}
          </section>

          <Card className="flex flex-wrap items-center justify-between gap-3 border-[#f59e0b]/40 bg-[#fef3c7]/25 px-5 py-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-[#92400e]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                Sandbox Paid (Excluded): BDT {overview.kpis.sandboxPaidBdt} (
                {overview.kpis.sandboxPaidCount})
              </span>
              <span>
                Zero-Fee Waived Requests:{" "}
                <strong className="tabular-nums">
                  {overview.kpis.zeroFeeWaivedRequestCount}
                </strong>{" "}
                (no payment records)
              </span>
            </div>
            <Link
              href="/admin/payments"
              className="font-semibold text-[var(--primary)] hover:underline"
            >
              Inspect payment ledger →
            </Link>
          </Card>

          <AdminAnalyticsCharts overview={overview} />
        </>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Platform management
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group focus-visible:outline-none"
              >
                <Card className="flex h-full flex-col justify-between gap-4 p-5 transition-colors group-hover:border-[var(--primary)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--ring)]">
                  <div className="space-y-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold text-[var(--foreground)]">
                      {mod.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {mod.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)]">
                    Manage
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
