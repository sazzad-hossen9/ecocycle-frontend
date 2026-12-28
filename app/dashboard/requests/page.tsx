"use client";

import { PlusCircle, Search } from "lucide-react";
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
  customerApi,
  REQUEST_STATUSES,
  type RequestStatus,
  type RequestSummary,
} from "@/lib/api/customer";
import type { PaginationMeta } from "@/lib/api/master-data";

export default function MyRequestsPage() {
  const [items, setItems] = useState<RequestSummary[]>([]);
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
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "">("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    customerApi
      .listMyRequests({
        page,
        pageSize: 10,
        search,
        requestStatus: statusFilter,
        sortBy: "createdAt",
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
          err instanceof Error ? err.message : "Could not load your requests."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter, sortOrder, reloadTick]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            My Collection Requests
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Search by request number, filter by status, and inspect pickup
            details.
          </p>
        </div>
        <Link href="/dashboard/request-pickup">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Request
          </Button>
        </Link>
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
              placeholder="Search request number (e.g. EC-2026-...)"
              aria-label="Search by request number"
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by request status"
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value as RequestStatus | "");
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
            aria-label="Sort by request date"
            value={sortOrder}
            onChange={(e) => {
              setLoading(true);
              setSortOrder(e.target.value as "desc" | "asc");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="desc">Newest requests first</option>
            <option value="asc">Oldest requests first</option>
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

      <Card className="overflow-hidden">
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
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-[var(--foreground)]">
              No matching collection requests found
            </p>
            <p className="max-w-sm text-xs text-[var(--muted-foreground)]">
              {search || statusFilter
                ? "Try clearing your search or status filter."
                : "Submit your first waste collection request to see it listed here."}
            </p>
            {!search && !statusFilter && (
              <Link href="/dashboard/request-pickup">
                <Button size="sm">Request Waste Pickup</Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/45 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-5 py-3">Request No.</th>
                    <th className="px-4 py-3">Categories</th>
                    <th className="px-4 py-3">Area</th>
                    <th className="px-4 py-3">Pickup Date</th>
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
                      <td className="max-w-[180px] truncate px-4 py-3.5 text-[var(--muted-foreground)]">
                        {req.categoryNames.join(", ")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[var(--muted-foreground)]">
                        {req.areaName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--muted-foreground)]">
                        {req.scheduledPickupDate ?? req.preferredPickupDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                        {req.finalFeeBdt !== null ? (
                          <span className="font-semibold text-[var(--primary)]">
                            BDT {req.finalFeeBdt}
                          </span>
                        ) : (
                          <span className="text-[var(--foreground)]">
                            Est. BDT {req.estimatedFeeBdt}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <RequestStatusBadge status={req.requestStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <Link href={`/dashboard/requests/${req.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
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
                    <div>
                      <p className="font-semibold text-[var(--foreground)]">
                        {req.requestNumber}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {req.categoryNames.join(", ")}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.requestStatus} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                    <span>
                      {req.areaName} •{" "}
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
                    <Link href={`/dashboard/requests/${req.id}`}>
                      <Button variant="outline" size="sm">
                        View Details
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
