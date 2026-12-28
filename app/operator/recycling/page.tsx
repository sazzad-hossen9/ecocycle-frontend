"use client";

import { CheckCircle2, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PaginationMeta } from "@/lib/api/master-data";
import {
  operatorApi,
  type PublicRecyclingCenter,
  type RecyclingQueueItem,
} from "@/lib/api/operator";
import { gramsToKgString, kgInputToGrams } from "@/lib/schemas/request";

interface SortingTarget {
  requestId: string;
  requestNumber: string;
  categoryId: string;
  categoryName: string;
  actualWeightGrams: number;
  actualWeightKg: string;
  savedCenterId: string | null;
  savedCenterName: string | null;
}

export default function OperatorRecyclingPage() {
  const [queue, setQueue] = useState<RecyclingQueueItem[]>([]);
  const [centers, setCenters] = useState<PublicRecyclingCenter[]>([]);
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
  const [queueFilter, setQueueFilter] = useState<
    "ALL" | "PENDING" | "COMPLETED"
  >("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [target, setTarget] = useState<SortingTarget | null>(null);
  const [recyclableKg, setRecyclableKg] = useState("");
  const [nonRecyclableKg, setNonRecyclableKg] = useState("");
  const [centerId, setCenterId] = useState("");
  const [notes, setNotes] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);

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
    Promise.all([
      operatorApi.listRecyclingQueue({
        page,
        pageSize: 10,
        search: search || undefined,
        queueFilter,
      }),
      operatorApi.listPublicRecyclingCenters(),
    ])
      .then(([queueRes, centerRes]) => {
        if (!active) return;
        setQueue(queueRes.data);
        setPagination(queueRes.pagination);
        setCenters(centerRes.data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load recycling queue."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, queueFilter, reloadTick]);

  const openSortingModal = (req: RecyclingQueueItem, item: RecyclingQueueItem["items"][number]) => {
    const existing = req.recyclingSummary.find(
      (r) => r.categoryId === item.categoryId
    );
    setModalError(null);
    setSuccess(null);
    setTarget({
      requestId: req.id,
      requestNumber: req.requestNumber,
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      actualWeightGrams: item.actualWeightGrams,
      actualWeightKg: item.actualWeightKg,
      savedCenterId: existing?.recyclingCenterId ?? null,
      savedCenterName: existing?.recyclingCenterName ?? null,
    });
    if (existing) {
      setRecyclableKg(existing.recyclableWeightKg);
      setNonRecyclableKg(existing.nonRecyclableWeightKg);
      setNotes(existing.notes ?? "");
      setCenterId(existing.recyclingCenterId ?? "");
    } else if (item.actualWeightGrams === 0) {
      setRecyclableKg("0");
      setNonRecyclableKg("0");
      setNotes("Zero collected weight reconciled as 0/0.");
      setCenterId("");
    } else {
      setRecyclableKg(item.actualWeightKg);
      setNonRecyclableKg("0");
      setNotes("");
      setCenterId("");
    }
  };

  const recGrams = kgInputToGrams(recyclableKg);
  const nonRecGrams = kgInputToGrams(nonRecyclableKg);
  const sumMatches =
    target !== null &&
    recGrams !== null &&
    nonRecGrams !== null &&
    recGrams + nonRecGrams === target.actualWeightGrams;

  const eligibleCenters = target
    ? centers.filter(
        (c) =>
          c.acceptedCategoryIds.length === 0 ||
          c.acceptedCategoryIds.includes(target.categoryId)
      )
    : [];

  const savedCenterMissing =
    target !== null &&
    target.savedCenterId !== null &&
    !eligibleCenters.some((c) => c.id === target.savedCenterId);

  const handleSaveSorting = async () => {
    if (!target || !sumMatches) {
      setModalError(
        "Recyclable + non-recyclable weight must equal actual collected weight."
      );
      return;
    }
    if (savedCenterMissing && centerId === target.savedCenterId) {
      setModalError(
        "The previously saved recycling center is no longer active or eligible for this category. Choose an active center or None / sorted internally before saving."
      );
      return;
    }
    setSaving(true);
    setModalError(null);
    try {
      await operatorApi.upsertRecyclingItem(
        target.requestId,
        target.categoryId,
        {
          recyclableWeightKg: recyclableKg.trim(),
          nonRecyclableWeightKg: nonRecyclableKg.trim(),
          recyclingCenterId: centerId || null,
          notes: notes.trim() || null,
        }
      );
      setTarget(null);
      setSuccess(
        `Saved sorting record for ${target.categoryName} (${target.requestNumber}).`
      );
      setReloadTick((t) => t + 1);
    } catch (err: unknown) {
      setModalError(
        err instanceof Error ? err.message : "Could not save sorting record."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteRequest = async (reqId: string, reqNumber: string) => {
    setError(null);
    setSuccess(null);
    setCompletingId(reqId);
    try {
      await operatorApi.completeRequest(reqId);
      setSuccess(`Request ${reqNumber} marked as COMPLETED.`);
      setReloadTick((t) => t + 1);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not complete request."
      );
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Waste Sorting &amp; Recycling
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Only verified paid requests and Admin-waived zero-fee requests
          (`WAIVED_FOR_RECYCLING`) appear here. Recyclable + non-recyclable
          weight must equal actual collected weight for every category before
          marking a request completed.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search request # or Customer"
              aria-label="Search recycling queue by request number or customer name"
              className="pl-9"
            />
          </div>
          <select
            aria-label="Filter recycling queue"
            value={queueFilter}
            onChange={(e) => {
              setLoading(true);
              setQueueFilter(
                e.target.value as "ALL" | "PENDING" | "COMPLETED"
              );
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[var(--border)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:w-48"
          >
            <option value="ALL">All queue items</option>
            <option value="PENDING">Pending sorting</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Card key={idx} className="h-40 animate-pulse bg-[var(--muted)]/50 p-6" />
          ))}
        </div>
      ) : queue.length === 0 ? (
        <Card className="space-y-3 px-6 py-14 text-center">
          <p className="text-sm font-medium text-[var(--foreground)]">
            {search || queueFilter !== "ALL"
              ? "No recycling records match your filters"
              : "No requests are ready for recycling yet"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {search || queueFilter !== "ALL"
              ? "Clear your search or filter to see more items."
              : "Requests unlock once payment is verified or the Admin applies a one-time WAIVED_FOR_RECYCLING resolution."}
          </p>
          {(search || queueFilter !== "ALL") && (
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  setSearchInput("");
                  setSearch("");
                  setQueueFilter("ALL");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-5">
          {queue.map((req) => (
            <Card key={req.id} className="min-w-0 overflow-hidden p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--foreground)]">
                      {req.requestNumber}
                    </h2>
                    <RequestStatusBadge status={req.requestStatus} />
                    <PaymentStatusBadge status={req.paymentStatus} />
                    {req.zeroFeeDecision === "WAIVED_FOR_RECYCLING" && (
                      <Badge variant="neutral">WAIVED_FOR_RECYCLING</Badge>
                    )}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {req.customerName} • Actual total:{" "}
                    <strong className="tabular-nums">
                      {req.totalActualWeightKg ?? "0"} kg
                    </strong>
                  </p>
                </div>

                {req.requestStatus !== "COMPLETED" && (
                  <Button
                    size="sm"
                    disabled={
                      !req.canOperatorComplete || completingId === req.id
                    }
                    onClick={() =>
                      void handleCompleteRequest(req.id, req.requestNumber)
                    }
                  >
                    {completingId === req.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    Mark Request Completed
                  </Button>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {req.items.map((item) => {
                  const rec = req.recyclingSummary.find(
                    (r) => r.categoryId === item.categoryId
                  );
                  return (
                    <div
                      key={item.categoryId}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/20 p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--foreground)]">
                            {item.categoryName}
                          </span>
                          <Badge
                            variant={
                              item.processingStatus === "PROCESSED"
                                ? "active"
                                : "inactive"
                            }
                          >
                            {item.processingStatus}
                          </Badge>
                        </div>
                        <p className="text-xs tabular-nums text-[var(--muted-foreground)]">
                          Actual collected: {item.actualWeightKg} kg
                        </p>
                        {rec && (
                          <p className="text-xs tabular-nums text-[var(--foreground)]">
                            Recyclable: {rec.recyclableWeightKg} kg •
                            Non-recyclable: {rec.nonRecyclableWeightKg} kg
                            {rec.recyclingCenterName
                              ? ` • ${rec.recyclingCenterName}`
                              : ""}
                          </p>
                        )}
                      </div>

                      {req.requestStatus !== "COMPLETED" && (
                        <div className="flex justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openSortingModal(req, item)}
                          >
                            {item.processingStatus === "PROCESSED"
                              ? "Update Record"
                              : item.actualWeightGrams === 0
                                ? "Process 0/0"
                                : "Record Sorting"}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}

          <Card className="overflow-hidden">
            <PaginationBar
              pagination={pagination}
              disabled={loading}
              onPageChange={(nextPage) => {
                setLoading(true);
                setPage(nextPage);
              }}
            />
          </Card>
        </div>
      )}

      <Dialog
        open={Boolean(target)}
        onClose={() => {
          if (!saving) setTarget(null);
        }}
        title={target ? `Sort ${target.categoryName}` : "Sort waste"}
        description={
          target
            ? `${target.requestNumber} — actual collected weight is locked at ${target.actualWeightKg} kg.`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        {target && (
          <div className="space-y-4">
            {modalError && (
              <p role="alert" className="text-xs font-medium text-[var(--danger)]">
                {modalError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="rec-kg">Recyclable (kg) *</Label>
                <Input
                  id="rec-kg"
                  type="text"
                  inputMode="decimal"
                  value={recyclableKg}
                  onChange={(e) => setRecyclableKg(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nonrec-kg">Non-recyclable (kg) *</Label>
                <Input
                  id="nonrec-kg"
                  type="text"
                  inputMode="decimal"
                  value={nonRecyclableKg}
                  onChange={(e) => setNonRecyclableKg(e.target.value)}
                />
              </div>
            </div>

            <p
              className={`text-xs font-medium tabular-nums ${
                sumMatches ? "text-[var(--success)]" : "text-[var(--danger)]"
              }`}
            >
              Sum:{" "}
              {recGrams !== null && nonRecGrams !== null
                ? `${gramsToKgString(recGrams + nonRecGrams)} kg`
                : "invalid"}{" "}
              / {target.actualWeightKg} kg
              {sumMatches ? " ✓" : " (must match exactly)"}
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="recycling-center">
                Recycling center (optional)
              </Label>
              <select
                id="recycling-center"
                value={centerId}
                onChange={(e) => setCenterId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <option value="">None / sorted internally</option>
                {savedCenterMissing && target.savedCenterId && (
                  <option value={target.savedCenterId}>
                    {target.savedCenterName ?? "Saved center"} (saved — currently inactive)
                  </option>
                )}
                {eligibleCenters.map((center) => (
                  <option key={center.id} value={center.id}>
                    {center.name} ({center.city})
                  </option>
                ))}
              </select>
              {savedCenterMissing && (
                <p className="text-[11px] text-[var(--secondary-ink)]">
                  Saved center &ldquo;{target.savedCenterName ?? "previous center"}&rdquo; is currently inactive or does not accept this category. Select an active center or None / sorted internally when saving changes.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sorting-notes">Processing notes (optional)</Label>
              <Textarea
                id="sorting-notes"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => setTarget(null)}
              >
                Cancel
              </Button>
              <Button
                disabled={saving || !sumMatches}
                onClick={() => void handleSaveSorting()}
              >
                {saving && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Mark PROCESSED
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
