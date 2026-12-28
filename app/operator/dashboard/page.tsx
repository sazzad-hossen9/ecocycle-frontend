"use client";

import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Scale,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getRequestStatusLabel,
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { operatorApi, type OperatorOverview } from "@/lib/api/operator";

const PIE_COLORS = ["#0c6b47", "#1f8a5e", "#5aa886", "#9ac9b4", "#0d1f17"];

export default function OperatorDashboardPage() {
  const [overview, setOverview] = useState<OperatorOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    operatorApi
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
            : "Could not load Operator overview."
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
          label: "Total Assigned",
          value: String(overview.totalAssignedRequests),
          icon: ClipboardList,
        },
        {
          label: "New Assigned",
          value: String(overview.newAssignedRequests),
          icon: Inbox,
        },
        {
          label: "Scheduled Pickups",
          value: String(overview.scheduledPickups),
          icon: CalendarClock,
        },
        {
          label: "Collected Requests",
          value: String(overview.collectedRequests),
          icon: Truck,
        },
        {
          label: "Completed Requests",
          value: String(overview.completedRequests),
          icon: CheckCircle2,
        },
        {
          label: "Total Waste Collected",
          value: `${overview.totalWasteCollectedKg} kg`,
          icon: Scale,
        },
      ]
    : [];

  const statusChartData =
    overview?.statusDistribution
      .filter((entry) => entry.count > 0)
      .map((entry) => ({
        name: getRequestStatusLabel(entry.status),
        count: entry.count,
      })) ?? [];

  const categoryChartData =
    overview?.categoryDistribution.map((entry) => ({
      name: entry.categoryName,
      kg: Number(entry.actualWeightKg),
    })) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Operator Overview
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Manage your assigned pickups, record actual collected weights, and
            track recycling outcomes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/operator/requests">
            <Button variant="outline">Assigned Requests</Button>
          </Link>
          <Link href="/operator/recycling">
            <Button>Recycling Queue</Button>
          </Link>
        </div>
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
            aria-label="Operator summary"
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

          {/* Recharts visualizations */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="min-w-0 p-5">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Collection statistics by status
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Live breakdown of requests assigned to your account.
              </p>
              <div className="mt-4 h-64 w-full min-w-0">
                {statusChartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                    No assigned requests yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={statusChartData}
                      margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe7" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0f5c41" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card className="min-w-0 p-5">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Waste category distribution (kg)
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Actual recorded weights across collected requests.
              </p>
              <div className="mt-4 h-64 w-full min-w-0">
                {categoryChartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                    Collected category weights will appear after pickups are
                    weighed.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        dataKey="kg"
                        nameKey="name"
                        cx="50%"
                        cy="44%"
                        innerRadius={42}
                        outerRadius={74}
                        paddingAngle={2}
                      >
                        {categoryChartData.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `${val} kg`} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Recent assigned pickups
              </h2>
              <Link
                href="/operator/requests"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {overview.recentRequests.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[var(--muted-foreground)]">
                No requests are currently assigned to you.
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                      <tr>
                        <th className="px-5 py-3">Request</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Est. Weight</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {overview.recentRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-[var(--muted)]/25">
                          <td className="px-5 py-3.5 font-medium">
                            <Link
                              href={`/operator/requests/${req.id}`}
                              className="text-[var(--primary)] hover:underline"
                            >
                              {req.requestNumber}
                            </Link>
                          </td>
                          <td className="px-4 py-3.5 text-[var(--foreground)]">
                            {req.customerName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--muted-foreground)]">
                            {req.scheduledPickupDate ?? req.preferredPickupDate}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                            {req.totalEstimatedWeightKg} kg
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
                      href={`/operator/requests/${req.id}`}
                      className="block space-y-2 p-4 hover:bg-[var(--muted)]/25"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--primary)]">
                          {req.requestNumber}
                        </span>
                        <RequestStatusBadge status={req.requestStatus} />
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {req.customerName} • {req.totalEstimatedWeightKg} kg
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="tabular-nums text-[var(--muted-foreground)]">
                          {req.scheduledPickupDate ?? req.preferredPickupDate}
                        </span>
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
