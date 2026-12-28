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
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/api/customer";
import type { PaginationMeta } from "@/lib/api/master-data";
import {
  operatorApi,
  type OperatorRequestSummary,
} from "@/lib/api/operator";

export default function OperatorRequestsPage() {
  const [items, setItems] = useState<OperatorRequestSummary[]>([]);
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
  const [sortBy, setSortBy] = useState<
    "preferredPickupDate" | "scheduledPickupDate" | "createdAt"
  >("preferredPickupDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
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
    operatorApi
      .listAssignedRequests({
        page,
        pageSize: 10,
        search: search || undefined,
        requestStatus,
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
            : "Could not load assigned requests."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, requestStatus, sortBy, sortOrder, reloadTick]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          My Assigned Requests
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Only collection requests assigned to your Operator account appear
          here. Confirm schedules and record actual collected weights.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search request no. or Customer name"
              aria-label="Search assigned requests"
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
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="">All request statuses</option>
            {REQUEST_STATUSES.map((st) => (
              <option key={st} value={st}>
                {getRequestStatusLabel(st)}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort assigned requests"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [nextSort, nextOrder] = e.target.value.split(":") as [
                "preferredPickupDate" | "scheduledPickupDate" | "createdAt",
                "asc" | "desc",
              ];
              setLoading(true);
              setSortBy(nextSort);
              setSortOrder(nextOrder);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="preferredPickupDate:asc">Earliest preferred date</option>
            <option value="scheduledPickupDate:asc">Earliest scheduled date</option>
            <option value="createdAt:desc">Newest submitted</option>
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
              No assigned requests found
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {search || requestStatus
                ? "Try clearing your search or filter."
                : "Requests assigned to you by the Admin will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/45 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-4 py-3">Request No.</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">Pickup Date</th>
                    <th className="px-4 py-3">Est. Weight</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((req) => (
                    <tr key={req.id} className="hover:bg-[var(--muted)]/25">
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[var(--foreground)]">
                        {req.requestNumber}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--foreground)]">
                        {req.customerName}
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3.5 text-xs text-[var(--muted-foreground)]">
                        {req.pickupAddress}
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
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Link href={`/operator/requests/${req.id}`}>
                          <Button variant="outline" size="sm">
                            Manage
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
                <div key={req.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--foreground)]">
                        {req.requestNumber}
                      </p>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        {req.customerName} • {req.pickupAddress}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.requestStatus} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                    <span className="tabular-nums">
                      {req.scheduledPickupDate ?? req.preferredPickupDate} •{" "}
                      {req.totalEstimatedWeightKg} kg
                    </span>
                    <PaymentStatusBadge status={req.paymentStatus} />
                  </div>
                  <div className="flex justify-end">
                    <Link href={`/operator/requests/${req.id}`}>
                      <Button variant="outline" size="sm">
                        Manage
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
