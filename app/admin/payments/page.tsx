"use client";

import {
  BadgeCheck,
  CreditCard,
  FlaskConical,
  Search,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import {
  GatewayModeBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PaginationMeta } from "@/lib/api/master-data";
import {
  GATEWAY_MODES,
  PAYMENT_DOC_STATUSES,
  paymentsApi,
  type AdminPayment,
  type AdminRevenueSummary,
  type GatewayMode,
  type PaymentDocStatus,
} from "@/lib/api/payments";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminPaymentsPage() {
  const [summary, setSummary] = useState<AdminRevenueSummary | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [items, setItems] = useState<AdminPayment[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentDocStatus | "">("");
  const [modeFilter, setModeFilter] = useState<GatewayMode | "">("");
  const [sortBy, setSortBy] = useState<"createdAt" | "amountMinor">(
    "createdAt"
  );
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchInput.trim();
      setSearch((prev) => {
        if (prev !== next) {
          setLoading(true);
          setPage(1);
        }
        return next;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    paymentsApi
      .getRevenueSummary()
      .then((res) => {
        if (!active) return;
        setSummary(res.summary);
        setSummaryError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setSummaryError(
          err instanceof Error
            ? err.message
            : "Could not load revenue summary."
        );
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  useEffect(() => {
    let active = true;
    paymentsApi
      .listAdminPayments({
        page,
        pageSize: 10,
        search,
        paymentStatus: statusFilter,
        gatewayMode: modeFilter,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.data);
        setPagination(res.pagination);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load payments."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, statusFilter, modeFilter, sortBy, sortOrder, reloadTick]);

  return (
    <div className="min-w-0 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Payments &amp; Revenue
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Monitor SSLCommerz payment records across Live and Sandbox modes.
          Actual production revenue counts only verified LIVE PAID transactions.
        </p>
      </header>

      {/* Revenue Summary Cards */}
      {summaryError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-xs font-medium text-[var(--danger)]"
        >
          {summaryError}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-2 border-[var(--primary)]/25 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--primary)]">
            <span>Actual Revenue (LIVE Paid)</span>
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
            {summary ? `BDT ${summary.actualRevenueBdt}` : "—"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {summary
              ? `${summary.actualPaidCount} verified LIVE payment${summary.actualPaidCount === 1 ? "" : "s"}`
              : "Loading live totals..."}
          </p>
        </Card>

        <Card className="space-y-2 border-[var(--secondary)]/40 bg-[var(--secondary-soft)] p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--secondary-ink)]">
            <span>Sandbox Paid (Excluded)</span>
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
            {summary ? `BDT ${summary.sandboxPaidBdt}` : "—"}
          </p>
          <p className="text-xs text-[var(--secondary-ink)]">
            {summary
              ? `${summary.sandboxPaidCount} test payment${summary.sandboxPaidCount === 1 ? "" : "s"} — excluded from actual revenue`
              : "Loading sandbox totals..."}
          </p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <span>Zero-Fee Waived Requests</span>
            <BadgeCheck
              className="h-4 w-4 shrink-0 text-[var(--primary)]"
              aria-hidden="true"
            />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
            {summary ? summary.zeroFeeWaivedRequestCount : "—"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Waived for recycling — no payment documents created
          </p>
        </Card>
      </div>

      {/* Filters & Ledger */}
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tran ID, request, user"
              aria-label="Search payments by transaction ID, request number, or customer"
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value as PaymentDocStatus | "");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="">All statuses</option>
            {PAYMENT_DOC_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by gateway mode"
            value={modeFilter}
            onChange={(e) => {
              setLoading(true);
              setModeFilter(e.target.value as GatewayMode | "");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="">All modes</option>
            {GATEWAY_MODES.map((m) => (
              <option key={m} value={m}>
                {m === "LIVE" ? "Live" : "Sandbox"}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort field"
            value={sortBy}
            onChange={(e) => {
              setLoading(true);
              setSortBy(e.target.value as "createdAt" | "amountMinor");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="createdAt">Sort: Date</option>
            <option value="amountMinor">Sort: Amount</option>
          </select>

          <select
            aria-label="Sort order"
            value={sortOrder}
            onChange={(e) => {
              setLoading(true);
              setSortOrder(e.target.value as "asc" | "desc");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-[var(--muted)]/60"
              />
            ))}
          </div>
        ) : error ? (
          <div className="space-y-3 px-6 py-12 text-center">
            <p className="text-sm font-medium text-[var(--danger)]">{error}</p>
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
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--muted)] text-[var(--primary)]">
              <CreditCard className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              No payments match your filters
            </h2>
            <p className="max-w-md text-sm text-[var(--muted-foreground)]">
              SSLCommerz payment attempts will appear here once Customers start
              paying for collected requests with positive final fees.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table (6 compact columns fit cleanly at 1280px without horizontal scroll) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-4 py-3">Transaction / Request</th>
                    <th className="px-3 py-3">Customer</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Status / Mode</th>
                    <th className="px-3 py-3">Created</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--muted)]/20">
                      <td className="px-4 py-3">
                        <p className="font-mono text-[11px] font-medium text-[var(--foreground)]">
                          {p.tranId}
                        </p>
                        <Link
                          href={`/admin/requests/${p.requestId}`}
                          className="text-xs font-medium text-[var(--primary)] hover:underline"
                        >
                          {p.requestNumber}
                        </Link>
                      </td>
                      <td className="max-w-[170px] px-3 py-3">
                        <p className="truncate font-medium text-[var(--foreground)]">
                          {p.customerName}
                        </p>
                        <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                          {p.customerEmail}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold tabular-nums text-[var(--foreground)]">
                        BDT {p.amountBdt}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <PaymentStatusBadge status={p.paymentStatus} />
                          <GatewayModeBadge mode={p.gatewayMode} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[11px] tabular-nums text-[var(--muted-foreground)]">
                        {formatDateTime(p.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link href={`/admin/payments/${p.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="space-y-3 rounded-xl border border-[var(--border)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-[var(--foreground)]">
                        {p.tranId}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {p.customerName} • {p.requestNumber}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">
                      BDT {p.amountBdt}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={p.paymentStatus} />
                    <GatewayModeBadge mode={p.gatewayMode} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                    <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
                      {formatDateTime(p.createdAt)}
                    </span>
                    <Link href={`/admin/payments/${p.id}`}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <PaginationBar
              pagination={pagination}
              disabled={loading}
              onPageChange={(next) => {
                setLoading(true);
                setPage(next);
              }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
