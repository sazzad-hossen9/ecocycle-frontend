"use client";

import {
  CreditCard,
  ExternalLink,
  Eye,
  Loader2,
  RefreshCw,
  Search,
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
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import type { PaginationMeta } from "@/lib/api/master-data";
import {
  GATEWAY_MODES,
  isSafeGatewayRedirectUrl,
  PAYMENT_DOC_STATUSES,
  paymentsApi,
  type CustomerPayment,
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

export default function CustomerPaymentsPage() {
  const [items, setItems] = useState<CustomerPayment[]>([]);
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
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [selected, setSelected] = useState<CustomerPayment | null>(null);
  const [checkingTranId, setCheckingTranId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    tone: "ok" | "warn" | "err";
    text: string;
  } | null>(null);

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
      .listMyPayments({
        page,
        pageSize: 10,
        search,
        paymentStatus: statusFilter,
        gatewayMode: modeFilter,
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
          err instanceof Error
            ? err.message
            : "Could not load payment history."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, statusFilter, modeFilter, sortOrder, reloadTick]);

  const handleCheckStatus = async (tranId: string) => {
    setActionMessage(null);
    setCheckingTranId(tranId);
    try {
      const res = await paymentsApi.verifyMine(tranId);
      setItems((prev) =>
        prev.map((row) => (row.tranId === tranId ? res.payment : row))
      );
      setSelected((prev) => (prev?.tranId === tranId ? res.payment : prev));
      if (res.outcome === "PAID" || res.outcome === "ALREADY_PAID") {
        setActionMessage({
          tone: "ok",
          text: `Payment ${tranId} is verified as PAID.`,
        });
      } else if (res.outcome === "FAILED") {
        setActionMessage({
          tone: "err",
          text:
            res.payment.failureReason ??
            `Payment ${tranId} could not be completed. You can retry from the collection request.`,
        });
      } else {
        setActionMessage({
          tone: "warn",
          text: `Payment ${tranId} is still pending verification with SSLCommerz.`,
        });
      }
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not check payment status right now.";
      setActionMessage({ tone: "err", text: message });
    } finally {
      setCheckingTranId(null);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Payment History
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Review your server-verified SSLCommerz transactions. Sandbox test
            attempts are clearly labeled and excluded from live revenue totals.
          </p>
        </div>
        <Link href="/dashboard/requests">
          <Button variant="outline">View My Requests</Button>
        </Link>
      </div>

      {actionMessage && (
        <div
          role={actionMessage.tone === "err" ? "alert" : "status"}
          className={
            actionMessage.tone === "ok"
              ? "rounded-xl border border-[var(--primary)]/25 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
              : actionMessage.tone === "warn"
                ? "rounded-xl border border-[var(--secondary)]/40 bg-[var(--secondary-soft)] px-4 py-3 text-sm font-medium text-[var(--secondary-ink)]"
                : "rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
          }
        >
          {actionMessage.text}
        </div>
      )}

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
              placeholder="Search request # or transaction ID"
              aria-label="Search payments by request number or transaction ID"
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
            aria-label="Sort payments"
            value={sortOrder}
            onChange={(e) => {
              setLoading(true);
              setSortOrder(e.target.value as "asc" | "desc");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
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
              No payment records found
            </h2>
            <p className="max-w-md text-sm text-[var(--muted-foreground)]">
              {search || statusFilter || modeFilter
                ? "Try clearing your search or filters to see more transactions."
                : "When a collected request has a positive final fee, you can pay online with SSLCommerz from the request details page. Zero-fee waived requests do not create payment records."}
            </p>
            {(search || statusFilter || modeFilter) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  setSearchInput("");
                  setSearch("");
                  setStatusFilter("");
                  setModeFilter("");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-3.5 py-3">Request #</th>
                    <th className="px-3 py-3">Transaction ID</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Method</th>
                    <th className="px-3 py-3">Mode</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3.5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--muted)]/20">
                      <td className="whitespace-nowrap px-3.5 py-3 font-medium">
                        <Link
                          href={`/dashboard/requests/${p.requestId}`}
                          className="text-[var(--primary)] hover:underline"
                        >
                          {p.requestNumber}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] text-[var(--foreground)]">
                        {p.tranId}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums font-medium">
                        BDT {p.amountBdt}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[var(--muted-foreground)]">
                        {p.paymentMethod ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <GatewayModeBadge mode={p.gatewayMode} />
                      </td>
                      <td className="px-3 py-3">
                        <PaymentStatusBadge status={p.paymentStatus} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[11px] tabular-nums text-[var(--muted-foreground)]">
                        {formatDateTime(p.paidAt ?? p.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {p.paymentStatus === "PENDING" && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={checkingTranId === p.tranId}
                              onClick={() => void handleCheckStatus(p.tranId)}
                            >
                              {checkingTranId === p.tranId ? (
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <RefreshCw
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              Check
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelected(p)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Button>
                        </div>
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
                      <Link
                        href={`/dashboard/requests/${p.requestId}`}
                        className="text-sm font-semibold text-[var(--primary)] hover:underline"
                      >
                        {p.requestNumber}
                      </Link>
                      <p className="truncate font-mono text-xs text-[var(--muted-foreground)]">
                        {p.tranId}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-[var(--foreground)]">
                      BDT {p.amountBdt}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={p.paymentStatus} />
                    <GatewayModeBadge mode={p.gatewayMode} />
                    {p.paymentMethod && (
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {p.paymentMethod}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                    <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
                      {formatDateTime(p.paidAt ?? p.createdAt)}
                    </span>
                    <div className="flex items-center gap-2">
                      {p.paymentStatus === "PENDING" && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={checkingTranId === p.tranId}
                          onClick={() => void handleCheckStatus(p.tranId)}
                        >
                          {checkingTranId === p.tranId ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <RefreshCw
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          Check
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(p)}
                      >
                        View
                      </Button>
                    </div>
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

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Payment details"
        description={selected ? `Transaction ${selected.tranId}` : undefined}
        maxWidthClass="max-w-lg"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <PaymentStatusBadge status={selected.paymentStatus} />
              <GatewayModeBadge mode={selected.gatewayMode} />
            </div>

            {selected.gatewayMode === "SANDBOX" && (
              <div className="rounded-xl border border-[var(--secondary)]/40 bg-[var(--secondary-soft)] px-3.5 py-2.5 text-xs text-[var(--secondary-ink)]">
                This is a Sandbox test transaction. No real money was charged,
                and it is excluded from actual live revenue totals.
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/25 p-4 text-xs">
              <div>
                <dt className="text-[var(--muted-foreground)]">Request #</dt>
                <dd className="mt-0.5 font-medium">
                  <Link
                    href={`/dashboard/requests/${selected.requestId}`}
                    className="text-[var(--primary)] hover:underline"
                  >
                    {selected.requestNumber}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Amount</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">
                  {selected.currency} {selected.amountBdt}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Gateway</dt>
                <dd className="mt-0.5 font-medium">{selected.gateway}</dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Outcome</dt>
                <dd className="mt-0.5 font-medium">
                  {selected.gatewayOutcome ?? "Pending"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Method</dt>
                <dd className="mt-0.5 font-medium">
                  {selected.paymentMethod ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Bank Ref</dt>
                <dd className="mt-0.5 break-all font-mono">
                  {selected.bankTranId ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Initiated</dt>
                <dd className="mt-0.5 tabular-nums">
                  {formatDateTime(selected.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Paid At</dt>
                <dd className="mt-0.5 tabular-nums">
                  {formatDateTime(selected.paidAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Session TTL</dt>
                <dd className="mt-0.5 tabular-nums">
                  {formatDateTime(selected.expiresAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Verified At</dt>
                <dd className="mt-0.5 tabular-nums">
                  {formatDateTime(selected.verifiedAt)}
                </dd>
              </div>
            </dl>

            {selected.failureReason && (
              <div className="rounded-xl border border-[var(--danger)]/25 bg-[var(--danger-surface)]/70 px-3.5 py-2.5 text-xs text-[var(--danger)]">
                {selected.failureReason}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              {selected.paymentStatus === "PENDING" && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={checkingTranId === selected.tranId}
                    onClick={() => void handleCheckStatus(selected.tranId)}
                  >
                    {checkingTranId === selected.tranId ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Check Payment Status
                  </Button>
                  {isSafeGatewayRedirectUrl(selected.gatewayPageUrl) && (
                    <Button
                      size="sm"
                      onClick={() => {
                        window.location.assign(selected.gatewayPageUrl!);
                      }}
                    >
                      Continue to Checkout
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Button>
                  )}
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelected(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
