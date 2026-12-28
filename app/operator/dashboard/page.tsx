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
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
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

const emptySubscribe = () => () => undefined;

export default function OperatorDashboardPage() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted && resolvedTheme === "dark";

  const chartPalette = isDark
    ? {
        primary: "#22c55e",
        grid: "#1e2e27",
        tick: "#9cb2a6",
        tooltipBg: "#101915",
        tooltipBorder: "#2c4338",
        tooltipText: "#f2f7f4",
        pie: ["#22c55e", "#2dd4bf", "#f59e0b", "#4ade80", "#9cb2a6"],
      }
    : {
        primary: "#0c6b47",
        grid: "#e2ebe6",
        tick: "#3f554a",
        tooltipBg: "#ffffff",
        tooltipBorder: "#d2ded7",
        tooltipText: "#0d1f17",
        pie: ["#0c6b47", "#0f766e", "#d97706", "#16a34a", "#64748b"],
      };

  const tooltipStyle = {
    backgroundColor: chartPalette.tooltipBg,
    border: `1px solid ${chartPalette.tooltipBorder}`,
    borderRadius: "12px",
    color: chartPalette.tooltipText,
    fontSize: "12px",
  };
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
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={chartPalette.grid}
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: chartPalette.tick }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: chartPalette.tick }}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        itemStyle={{ color: chartPalette.tooltipText }}
                        labelStyle={{ color: chartPalette.tick }}
                      />
                      <Bar
                        dataKey="count"
                        fill={chartPalette.primary}
                        radius={[6, 6, 0, 0]}
                      />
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
                            fill={chartPalette.pie[idx % chartPalette.pie.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => `${val} kg`}
                        contentStyle={tooltipStyle}
                        itemStyle={{ color: chartPalette.tooltipText }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12, color: chartPalette.tick }}
                      />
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
