"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import {
  getRequestStatusLabel,
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  adminRequestsApi,
  type AdminRequestSummary,
} from "@/lib/api/admin-requests";
import {
  PAYMENT_STATUSES,
  REQUEST_STATUSES,
  type PaymentStatus,
  type RequestStatus,
} from "@/lib/api/customer";
import type { PaginationMeta } from "@/lib/api/master-data";

export default function AdminRequestsPage() {
  const [items, setItems] = useState<AdminRequestSummary[]>([]);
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
  const [requestStatus, setRequestStatus] = useState<RequestStatus | "">("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">("");
  const [sortBy, setSortBy] = useState<"createdAt" | "preferredPickupDate">(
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
    adminRequestsApi
      .list({
        page,
        pageSize: 10,
        search: search || undefined,
        requestStatus,
        paymentStatus,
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
          err instanceof Error
            ? err.message
            : "Could not load collection requests."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, requestStatus, paymentStatus, sortBy, sortOrder, reloadTick]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Collection Requests
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Review Customer pickup requests, assign or reassign active Operators
          before collection, reject with a reason, or cancel. Requests are
          preserved for audit integrity.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search request no. or Customer name"
              aria-label="Search by request number or Customer name"
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by request status"
            value={requestStatus}
            onChange={(e) => {
              setLoading(true);
              setRequestStatus(e.target.value as RequestStatus | "");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="">All request statuses</option>
            {REQUEST_STATUSES.map((st) => (
              <option key={st} value={st}>
                {getRequestStatusLabel(st)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentStatus}
            onChange={(e) => {
              setLoading(true);
              setPaymentStatus(e.target.value as PaymentStatus | "");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="">All payment statuses</option>
            {PAYMENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.charAt(0) + st.slice(1).toLowerCase()}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort collection requests"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [nextSortBy, nextSortOrder] = e.target.value.split(":") as [
                "createdAt" | "preferredPickupDate",
                "desc" | "asc",
              ];
              setLoading(true);
              setSortBy(nextSortBy);
              setSortOrder(nextSortOrder);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="createdAt:desc">Newest submitted</option>
            <option value="createdAt:asc">Oldest submitted</option>
            <option value="preferredPickupDate:asc">Earliest pickup date</option>
            <option value="preferredPickupDate:desc">Latest pickup date</option>
          </select>
        </div>
      </Card>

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

      <Card className="min-w-0 overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-[var(--muted)]"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-[var(--foreground)]">
              No matching collection requests found
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {search || requestStatus || paymentStatus
                ? "Try clearing your search or filters."
                : "Requests submitted by Customers will appear here for review."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/45 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-5 py-3">Request No.</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Area / Date</th>
                    <th className="px-4 py-3">Operator</th>
                    <th className="px-4 py-3">Est. / Final Fee</th>
                    <th className="px-4 py-3">Request Status</th>
                    <th className="px-4 py-3">Payment Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((req) => (
                    <tr key={req.id} className="hover:bg-[var(--muted)]/25">
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-[var(--foreground)]">
                        {req.requestNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--foreground)]">
                          {req.customerName}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {req.customerEmail}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[var(--muted-foreground)]">
                        <p>{req.areaName}</p>
                        <p className="text-xs tabular-nums">
                          {req.scheduledPickupDate ?? req.preferredPickupDate}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[var(--muted-foreground)]">
                        {req.operatorName ?? "Unassigned"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                        {req.finalFeeBdt !== null ? (
                          <span className="font-semibold text-[var(--primary)]">
                            BDT {req.finalFeeBdt}
                          </span>
                        ) : (
                          <span>Est. BDT {req.estimatedFeeBdt}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <RequestStatusBadge status={req.requestStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <Link href={`/admin/requests/${req.id}`}>
                          <Button variant="outline" size="sm">
                            Review
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--border)] md:hidden">
              {items.map((req) => (
                <div key={req.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--foreground)]">
                        {req.requestNumber}
                      </p>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        {req.customerName} • {req.areaName}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.requestStatus} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                    <span>
                      Op: {req.operatorName ?? "Unassigned"} •{" "}
                      {req.scheduledPickupDate ?? req.preferredPickupDate}
                    </span>
                    <PaymentStatusBadge status={req.paymentStatus} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium tabular-nums">
                      {req.finalFeeBdt !== null
                        ? `BDT ${req.finalFeeBdt}`
                        : `Est. BDT ${req.estimatedFeeBdt}`}
                    </span>
                    <Link href={`/admin/requests/${req.id}`}>
                      <Button variant="outline" size="sm">
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <PaginationBar
              pagination={pagination}
              disabled={loading}
              onPageChange={(nextPage) => {
                setLoading(true);
                setPage(nextPage);
              }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
