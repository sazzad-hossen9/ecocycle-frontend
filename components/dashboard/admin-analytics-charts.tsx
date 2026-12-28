"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getRequestStatusLabel } from "@/components/shared/status-badges";
import { Card } from "@/components/ui/card";
import type { AdminAnalyticsOverview } from "@/lib/api/analytics";

const emptySubscribe = () => () => undefined;

function useIsDarkTheme(): boolean {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  return mounted && resolvedTheme === "dark";
}

export function AdminAnalyticsCharts({
  overview,
}: {
  overview: AdminAnalyticsOverview;
}) {
  const isDark = useIsDarkTheme();

  const palette = isDark
    ? {
        primary: "#22c55e",
        secondary: "#f59e0b",
        accent: "#2dd4bf",
        neutralSlice: "#355043",
        grid: "#1e2e27",
        tick: "#9cb2a6",
        tooltipBg: "#101915",
        tooltipBorder: "#2c4338",
        tooltipText: "#f2f7f4",
      }
    : {
        primary: "#0c6b47",
        secondary: "#d97706",
        accent: "#0f766e",
        neutralSlice: "#c5d6cc",
        grid: "#e2ebe6",
        tick: "#3f554a",
        tooltipBg: "#ffffff",
        tooltipBorder: "#d2ded7",
        tooltipText: "#0d1f17",
      };

  const tooltipStyle = {
    backgroundColor: palette.tooltipBg,
    border: `1px solid ${palette.tooltipBorder}`,
    borderRadius: "12px",
    color: palette.tooltipText,
    fontSize: "12px",
  };

  const splitColors = [palette.primary, palette.neutralSlice];

  const monthlyCollectionData = overview.monthlyCollections.map((pt) => ({
    label: pt.label,
    requests: pt.requestCount,
    weightKg: Number(pt.collectedWeightKg),
  }));

  const monthlyRevenueData = overview.monthlyRevenue.map((pt) => ({
    label: pt.label,
    revenueBdt: Number(pt.revenueBdt),
    paidCount: pt.paidCount,
  }));

  const categoryData = overview.wasteByCategory.map((cat) => ({
    name:
      cat.categoryName.length > 14
        ? `${cat.categoryName.slice(0, 13)}…`
        : cat.categoryName,
    fullName: cat.categoryName,
    weightKg: Number(cat.collectedWeightKg),
  }));

  const hasRecyclingData =
    overview.recyclingSplit.recyclableWeightGrams +
      overview.recyclingSplit.nonRecyclableWeightGrams >
    0;

  const recyclingData = hasRecyclingData
    ? [
        {
          name: "Recyclable",
          value: Number(overview.recyclingSplit.recyclableWeightKg),
        },
        {
          name: "Non-recyclable",
          value: Number(overview.recyclingSplit.nonRecyclableWeightKg),
        },
      ]
    : [];

  const statusData = overview.statusDistribution
    .filter((entry) => entry.count > 0)
    .map((entry) => ({
      name: getRequestStatusLabel(entry.status),
      count: entry.count,
    }));

  const hasMonthlyCollections = monthlyCollectionData.some(
    (d) => d.requests > 0 || d.weightKg > 0
  );
  const hasMonthlyRevenue = monthlyRevenueData.some((d) => d.revenueBdt > 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Monthly Collections + Monthly LIVE Revenue */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="min-w-0 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Monthly collection requests &amp; weight
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Last {overview.months} months (Asia/Dhaka). Collected kg includes
            zero-fee collected records.
          </p>
          <div className="mt-4 h-72 w-full min-w-0">
            {!hasMonthlyCollections ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 text-center text-xs text-[var(--muted-foreground)]">
                No collection activity recorded in the selected window yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyCollectionData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: palette.tick }} />
                  <YAxis
                    yAxisId="left"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: palette.tick }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: palette.tick }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: palette.tooltipText }}
                    labelStyle={{ color: palette.tick }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: palette.tick }} />
                  <Bar
                    yAxisId="left"
                    dataKey="requests"
                    name="Requests"
                    fill={palette.primary}
                    radius={[6, 6, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="weightKg"
                    name="Collected (kg)"
                    stroke={palette.secondary}
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: palette.secondary }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="min-w-0 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Monthly revenue (LIVE Paid only)
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Verified SSLCommerz LIVE PAID transactions only. Sandbox test
            payments are excluded.
          </p>
          <div className="mt-4 h-72 w-full min-w-0">
            {!hasMonthlyRevenue ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 text-center text-xs text-[var(--muted-foreground)]">
                No verified LIVE revenue recorded in the last {overview.months}{" "}
                months.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyRevenueData}
                  margin={{ top: 8, right: 12, left: -8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: palette.tick }} />
                  <YAxis tick={{ fontSize: 11, fill: palette.tick }} />
                  <Tooltip
                    formatter={(val) => `BDT ${val}`}
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: palette.tooltipText }}
                    labelStyle={{ color: palette.tick }}
                  />
                  <Bar
                    dataKey="revenueBdt"
                    name="Revenue (BDT)"
                    fill={palette.secondary}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Row 2: Waste Category + Recycled Split + Status Distribution */}
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="min-w-0 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Waste category distribution
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Actual collected weight (kg) by category.
          </p>
          <div className="mt-4 h-64 w-full min-w-0">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 text-center text-xs text-[var(--muted-foreground)]">
                Collected category weights will appear once Operators weigh
                pickups.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: palette.tick }} />
                  <YAxis tick={{ fontSize: 11, fill: palette.tick }} />
                  <Tooltip
                    formatter={(val) => [`${val} kg`, "Collected"]}
                    labelFormatter={(_, payload) =>
                      String(payload?.[0]?.payload?.fullName ?? "")
                    }
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: palette.tooltipText }}
                    labelStyle={{ color: palette.tick }}
                  />
                  <Bar
                    dataKey="weightKg"
                    fill={palette.accent}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="min-w-0 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Recycled vs non-recycled
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Recycling rate: {overview.recyclingSplit.recyclingRatePercent}% of
            processed waste.
          </p>
          <div className="mt-4 h-64 w-full min-w-0">
            {!hasRecyclingData ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 text-center text-xs text-[var(--muted-foreground)]">
                Sorting outcomes appear after Operators mark recycling records
                PROCESSED.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={recyclingData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="44%"
                    innerRadius={44}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {recyclingData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={splitColors[idx % splitColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => `${val} kg`}
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: palette.tooltipText }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: palette.tick }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="min-w-0 p-5 lg:col-span-2 xl:col-span-1">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Request status distribution
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Live breakdown across all 9 official statuses.
          </p>
          <div className="mt-4 h-64 w-full min-w-0">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 text-center text-xs text-[var(--muted-foreground)]">
                No collection requests recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: palette.tick }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={106}
                    tick={{ fontSize: 11, fill: palette.tick }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: palette.tooltipText }}
                    labelStyle={{ color: palette.tick }}
                  />
                  <Bar
                    dataKey="count"
                    fill={palette.primary}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Row 3: Challenge 3 Breakdown Tables */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Area-wise collection statistics
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              Requests submitted and actual collected weight per service area.
            </p>
          </div>
          {overview.areaStats.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-[var(--muted-foreground)]">
              No area statistics yet.
            </p>
          ) : (
            <>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                    <tr>
                      <th className="px-5 py-3">Area</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3 text-right">Requests</th>
                      <th className="px-5 py-3 text-right">Collected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {overview.areaStats.map((area) => (
                      <tr key={area.areaId}>
                        <td className="px-5 py-3 font-medium text-[var(--foreground)]">
                          {area.areaName}
                        </td>
                        <td className="px-4 py-3 text-[var(--muted-foreground)]">
                          {area.areaCity}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {area.requestCount}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums font-medium">
                          {area.collectedWeightKg} kg
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="divide-y divide-[var(--border)] sm:hidden">
                {overview.areaStats.map((area) => (
                  <div
                    key={area.areaId}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--foreground)]">
                        {area.areaName}
                      </p>
                      <p className="text-[var(--muted-foreground)]">
                        {area.areaCity} &bull; {area.requestCount} req
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {area.collectedWeightKg} kg
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Recycling center performance
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              Processed records and recyclable share per active facility.
            </p>
          </div>
          {overview.centerPerformance.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-[var(--muted-foreground)]">
              No processed recycling center records yet.
            </p>
          ) : (
            <>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                    <tr>
                      <th className="px-5 py-3">Center</th>
                      <th className="px-3 py-3 text-right">Records</th>
                      <th className="px-3 py-3 text-right">Recycled</th>
                      <th className="px-3 py-3 text-right">Non-recycled</th>
                      <th className="px-5 py-3 text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {overview.centerPerformance.map((center) => (
                      <tr key={center.recyclingCenterId}>
                        <td className="px-5 py-3 font-medium text-[var(--foreground)]">
                          {center.recyclingCenterName}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {center.processedRecords}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-[var(--success)]">
                          {center.recyclableWeightKg} kg
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-[var(--muted-foreground)]">
                          {center.nonRecyclableWeightKg} kg
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums font-semibold">
                          {center.recyclingRatePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="divide-y divide-[var(--border)] sm:hidden">
                {overview.centerPerformance.map((center) => (
                  <div
                    key={center.recyclingCenterId}
                    className="space-y-1 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--foreground)]">
                        {center.recyclingCenterName}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--primary)]">
                        {center.recyclingRatePercent}%
                      </span>
                    </div>
                    <p className="tabular-nums text-[var(--muted-foreground)]">
                      {center.processedRecords} rec &bull;{" "}
                      {center.recyclableWeightKg} kg recycled &bull;{" "}
                      {center.nonRecyclableWeightKg} kg non-recycled
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
