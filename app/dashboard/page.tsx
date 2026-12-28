"use client";

import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  PlusCircle,
  Scale,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getRequestStatusLabel,
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  customerApi,
  REQUEST_STATUSES,
  type CustomerOverview,
} from "@/lib/api/customer";

export default function CustomerOverviewPage() {
  const [overview, setOverview] = useState<CustomerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    customerApi
      .getOverview()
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
            : "Could not load dashboard overview."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const kpis = overview
    ? [
        {
          label: "Total Requests",
          value: String(overview.totalRequests),
          icon: ClipboardList,
        },
        {
          label: "Pending Requests",
          value: String(overview.pendingRequests),
          icon: Clock3,
        },
        {
          label: "Scheduled Pickups",
          value: String(overview.scheduledPickups),
          icon: CalendarClock,
        },
        {
          label: "Completed Collections",
          value: String(overview.completedCollections),
          icon: CheckCircle2,
        },
        {
          label: "Total Waste Collected",
          value: `${overview.totalWasteCollectedKg} kg`,
          icon: Scale,
        },
        {
          label: "Total Amount Paid",
          value: `BDT ${overview.totalAmountPaidBdt}`,
          icon: Wallet,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Customer Overview
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Track your waste collection requests, verified weights, and pickup
            progress.
          </p>
        </div>
        <Link href="/dashboard/request-pickup">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Request Waste Pickup
          </Button>
        </Link>
      </div>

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
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} className="space-y-3 p-5">
              <div className="h-4 w-28 animate-pulse rounded bg-[var(--muted)]" />
              <div className="h-8 w-20 animate-pulse rounded bg-[var(--muted)]" />
            </Card>
          ))}
        </div>
      ) : overview ? (
        <>
          <section
            aria-label="Account summary"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} className="flex items-start justify-between p-5">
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

          <p className="text-xs text-[var(--muted-foreground)]">
            Total Amount Paid reflects verified LIVE SSLCommerz payments only.
            Sandbox test payments are excluded and visible in Payment History.
          </p>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="min-w-0 overflow-hidden xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
                <h2 className="text-base font-semibold text-[var(--foreground)]">
                  Recent collection requests
                </h2>
                <Link
                  href="/dashboard/requests"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {overview.recentRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    No collection requests yet
                  </p>
                  <p className="max-w-sm text-xs text-[var(--muted-foreground)]">
                    Schedule your first waste pickup to track status updates,
                    collected weights, and recycling outcomes here.
                  </p>
                  <Link href="/dashboard/request-pickup">
                    <Button size="sm">Request Waste Pickup</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                        <tr>
                          <th className="px-5 py-3">Request</th>
                          <th className="px-4 py-3">Categories</th>
                          <th className="px-4 py-3">Pickup Date</th>
                          <th className="px-4 py-3">Est. Fee</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {overview.recentRequests.map((req) => (
                          <tr key={req.id} className="hover:bg-[var(--muted)]/25">
                            <td className="whitespace-nowrap px-5 py-3.5 font-medium tabular-nums">
                              <Link
                                href={`/dashboard/requests/${req.id}`}
                                className="text-[var(--primary)] hover:underline"
                              >
                                {req.requestNumber}
                              </Link>
                            </td>
                            <td className="max-w-[200px] truncate px-4 py-3.5 text-[var(--muted-foreground)]">
                              {req.categoryNames.join(", ")}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--muted-foreground)]">
                              {req.preferredPickupDate}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--foreground)]">
                              BDT {req.estimatedFeeBdt}
                            </td>
                            <td className="px-4 py-3.5">
                              <RequestStatusBadge status={req.requestStatus} />
                            </td>
                            <td className="px-4 py-3.5">
                              <PaymentStatusBadge status={req.paymentStatus} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="divide-y divide-[var(--border)] md:hidden">
                    {overview.recentRequests.map((req) => (
                      <Link
                        key={req.id}
                        href={`/dashboard/requests/${req.id}`}
                        className="block space-y-2 p-4 hover:bg-[var(--muted)]/25"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--primary)]">
                            {req.requestNumber}
                          </span>
                          <RequestStatusBadge status={req.requestStatus} />
                        </div>
                        <p className="truncate text-xs text-[var(--muted-foreground)]">
                          {req.categoryNames.join(", ")}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="tabular-nums text-[var(--muted-foreground)]">
                            {req.preferredPickupDate} • BDT {req.estimatedFeeBdt}
                          </span>
                          <PaymentStatusBadge status={req.paymentStatus} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Request status overview
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Distribution across all your submitted requests.
              </p>
              <div className="mt-4 space-y-3">
                {REQUEST_STATUSES.map((status) => {
                  const count = overview.statusDistribution[status] ?? 0;
                  const pct =
                    overview.totalRequests > 0
                      ? Math.round((count / overview.totalRequests) * 100)
                      : 0;
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--foreground)]">
                          {getRequestStatusLabel(status)}
                        </span>
                        <span className="tabular-nums text-[var(--muted-foreground)]">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                        <div
                          className="h-full rounded-full bg-[var(--primary)] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
