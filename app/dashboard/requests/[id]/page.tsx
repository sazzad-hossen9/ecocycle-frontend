"use client";

import {
  ArrowLeft,
  CalendarClock,
  CreditCard,
  Loader2,
  MapPin,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getRequestStatusLabel,
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  customerApi,
  PICKUP_TIME_SLOT_LABELS,
  type RequestDetail,
  type RequestStatus,
} from "@/lib/api/customer";
import { isSafeGatewayRedirectUrl, paymentsApi } from "@/lib/api/payments";
import { cn } from "@/lib/utils";

const NORMAL_FLOW: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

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

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<{
    tone: "ok" | "warn" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!requestId) return;
    let active = true;
    customerApi
      .getMyRequest(requestId)
      .then((res) => {
        if (!active) return;
        setRequest(res.request);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load collection request."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestId]);

  const handleConfirmCancel = async () => {
    if (!request) return;
    setCancelError(null);
    setCancelling(true);
    try {
      const res = await customerApi.cancelMyRequest(request.id, cancelReason);
      setRequest(res.request);
      setCancelOpen(false);
      setCancelReason("");
    } catch (err: unknown) {
      setCancelError(
        err instanceof Error
          ? err.message
          : "Could not cancel this request. Please refresh and try again."
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    if (!request) return;
    setPaymentNotice(null);
    setPaying(true);
    try {
      const res = await paymentsApi.initiate(request.id);
      if (res.ambiguous || !isSafeGatewayRedirectUrl(res.gatewayPageUrl)) {
        setPaymentNotice({ tone: "warn", text: res.message });
        const refreshed = await customerApi.getMyRequest(request.id);
        setRequest(refreshed.request);
        return;
      }
      window.location.assign(res.gatewayPageUrl);
    } catch (err: unknown) {
      setPaymentNotice({
        tone: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not start SSLCommerz checkout. Please try again.",
      });
      const refreshed = await customerApi
        .getMyRequest(request.id)
        .catch(() => null);
      if (refreshed) setRequest(refreshed.request);
    } finally {
      setPaying(false);
    }
  };

  const handleCheckPayment = async () => {
    if (!request?.activePaymentTranId) return;
    setPaymentNotice(null);
    setCheckingPayment(true);
    try {
      const res = await paymentsApi.verifyMine(request.activePaymentTranId);
      const refreshed = await customerApi.getMyRequest(request.id);
      setRequest(refreshed.request);
      if (res.outcome === "PAID" || res.outcome === "ALREADY_PAID") {
        setPaymentNotice({
          tone: "ok",
          text: `Payment ${res.payment.tranId} verified as PAID.`,
        });
      } else if (res.outcome === "FAILED") {
        setPaymentNotice({
          tone: "err",
          text:
            res.payment.failureReason ??
            "The previous payment attempt failed. You can start a new payment now.",
        });
      } else {
        setPaymentNotice({
          tone: "warn",
          text: `Payment ${res.payment.tranId} is still pending verification with SSLCommerz.`,
        });
      }
    } catch (err: unknown) {
      setPaymentNotice({
        tone: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not check payment status right now.",
      });
    } finally {
      setCheckingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading request details...
      </div>
    );
  }

  if (error || !request) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <h1 className="text-lg font-semibold text-[var(--foreground)]">
          Unable to load request
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          {error ?? "This collection request could not be found."}
        </p>
        <Link href="/dashboard/requests">
          <Button variant="outline">Back to My Requests</Button>
        </Link>
      </Card>
    );
  }

  const currentFlowIndex = NORMAL_FLOW.indexOf(request.requestStatus);
  const isTerminalAlt =
    request.requestStatus === "CANCELLED" ||
    request.requestStatus === "REJECTED";
  const canPayNow =
    request.requestStatus === "AWAITING_PAYMENT" &&
    request.finalFeeMinor !== null &&
    request.finalFeeMinor > 0 &&
    request.zeroFeeResolution === null &&
    (request.paymentStatus === "UNPAID" || request.paymentStatus === "FAILED");
  const hasPendingPayment =
    request.requestStatus === "AWAITING_PAYMENT" &&
    request.finalFeeMinor !== null &&
    request.finalFeeMinor > 0 &&
    request.zeroFeeResolution === null &&
    request.paymentStatus === "PENDING";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to My Requests
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {request.requestNumber}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <span>Request status:</span>
            <RequestStatusBadge status={request.requestStatus} />
            <span className="ml-2">Payment status:</span>
            <PaymentStatusBadge status={request.paymentStatus} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canPayNow && (
            <Button
              disabled={paying}
              onClick={() => void handlePayNow()}
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              )}
              Pay Now (BDT {request.finalFeeBdt})
            </Button>
          )}
          {request.canCustomerCancel && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Request
            </Button>
          )}
        </div>
      </div>

      {paymentNotice && (
        <div
          role={paymentNotice.tone === "err" ? "alert" : "status"}
          className={
            paymentNotice.tone === "ok"
              ? "rounded-xl border border-[var(--primary)]/25 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
              : paymentNotice.tone === "warn"
                ? "rounded-xl border border-[var(--secondary)]/40 bg-[var(--secondary-soft)] px-4 py-3 text-sm font-medium text-[var(--secondary-ink)]"
                : "rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
          }
        >
          {paymentNotice.text}
        </div>
      )}

      {hasPendingPayment && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-[var(--secondary)]/40 bg-[var(--secondary-soft)] p-4 text-sm">
          <div className="space-y-0.5">
            <p className="font-semibold text-[var(--secondary-ink)]">
              Payment pending verification
            </p>
            <p className="text-xs text-[var(--secondary-ink)]">
              Attempt{" "}
              <span className="font-mono">
                {request.activePaymentTranId ?? "in progress"}
              </span>{" "}
              is awaiting SSLCommerz confirmation. Check its status before
              retrying.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {request.activePaymentTranId && (
              <Button
                variant="outline"
                size="sm"
                disabled={checkingPayment}
                onClick={() => void handleCheckPayment()}
              >
                {checkingPayment ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Check Payment Status
              </Button>
            )}
            <Link href="/dashboard/payments">
              <Button variant="outline" size="sm">
                Payment History
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {cancelError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {cancelError}
        </div>
      )}

      {isTerminalAlt && (
        <Card className="border-[var(--danger)]/25 bg-[var(--danger-surface)]/50 p-4 text-sm">
          <p className="font-semibold text-[var(--danger)]">
            {request.requestStatus === "CANCELLED"
              ? "Request cancelled"
              : "Request rejected"}
          </p>
          <p className="mt-1 text-[var(--foreground)]">
            {request.requestStatus === "CANCELLED"
              ? request.cancellationReason ??
                "This request was cancelled before collection completed."
              : request.rejectionReason ?? "This request was rejected by Admin."}
          </p>
        </Card>
      )}

      {request.zeroFeeResolution && (
        <Card className="border-[var(--primary)]/25 bg-[var(--muted)]/40 p-4 text-sm">
          <p className="font-semibold text-[var(--primary)]">
            Zero-fee resolution: {request.zeroFeeResolution.decision}
          </p>
          <p className="mt-1 text-[var(--foreground)]">
            {request.zeroFeeResolution.reason}
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Resolved on {formatDateTime(request.zeroFeeResolution.resolvedAt)}.
            No gateway payment document is created for waived zero-fee requests.
          </p>
        </Card>
      )}

      {/* Visual Status Timeline */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-[var(--foreground)]">
          Collection progress
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {NORMAL_FLOW.map((st, idx) => {
            const reached = !isTerminalAlt && currentFlowIndex >= idx;
            const active = !isTerminalAlt && currentFlowIndex === idx;
            return (
              <div
                key={st}
                className={cn(
                  "rounded-lg border px-2.5 py-2 text-center text-xs font-medium",
                  active
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : reached
                      ? "border-[var(--primary)]/30 bg-[var(--success-surface)] text-[var(--success)]"
                      : "border-[var(--border)] bg-white text-[var(--muted-foreground)]"
                )}
              >
                {getRequestStatusLabel(st)}
              </div>
            );
          })}
        </div>

        <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Activity timeline
          </h3>
          <ul className="space-y-2 text-sm">
            {request.statusHistory.map((entry, idx) => (
              <li
                key={`${entry.status}-${entry.at}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--muted)]/35 px-3 py-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <RequestStatusBadge status={entry.status} />
                  <span className="text-xs text-[var(--muted-foreground)]">
                    by {entry.changedByRole}
                  </span>
                  {entry.note && (
                    <span className="text-xs text-[var(--foreground)]">
                      — {entry.note}
                    </span>
                  )}
                </div>
                <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
                  {formatDateTime(entry.at)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            Pickup address
          </div>
          <p className="text-sm font-medium text-[var(--foreground)]">
            {request.pickupAddress}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {request.areaName}, {request.areaCity}
          </p>
          {request.instructions && (
            <p className="pt-1 text-xs text-[var(--muted-foreground)]">
              Notes: {request.instructions}
            </p>
          )}
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <CalendarClock
              className="h-4 w-4 text-[var(--primary)]"
              aria-hidden="true"
            />
            Pickup schedule
          </div>
          <p className="text-sm font-medium text-[var(--foreground)]">
            Preferred: {request.preferredPickupDate} (
            {PICKUP_TIME_SLOT_LABELS[request.preferredTimeSlot]})
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Confirmed:{" "}
            {request.scheduledPickupDate && request.scheduledTimeSlot
              ? `${request.scheduledPickupDate} (${PICKUP_TIME_SLOT_LABELS[request.scheduledTimeSlot]})`
              : "Awaiting Operator scheduling"}
          </p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <UserCheck
              className="h-4 w-4 text-[var(--primary)]"
              aria-hidden="true"
            />
            Assigned Operator
          </div>
          {request.operator ? (
            <>
              <p className="text-sm font-medium text-[var(--foreground)]">
                {request.operator.name}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Phone: {request.operator.phone ?? "Not provided"}
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              Not assigned yet (Admin review pending)
            </p>
          )}
        </Card>
      </div>

      {/* Categories & Weights */}
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Waste categories &amp; fees
          </h2>
          <div className="flex flex-wrap gap-4 text-xs">
            <span className="text-[var(--muted-foreground)]">
              Est. Fee:{" "}
              <strong className="tabular-nums text-[var(--foreground)]">
                BDT {request.estimatedFeeBdt}
              </strong>
            </span>
            <span className="text-[var(--muted-foreground)]">
              Final Fee:{" "}
              <strong className="tabular-nums text-[var(--primary)]">
                {request.finalFeeBdt !== null
                  ? `BDT ${request.finalFeeBdt}`
                  : "Pending weighing"}
              </strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-4 py-3">Rate / kg</th>
                <th className="px-4 py-3">Est. Weight</th>
                <th className="px-4 py-3">Actual Weight</th>
                <th className="px-4 py-3">Est. / Final Fee</th>
                <th className="px-4 py-3">Processing</th>
                <th className="px-5 py-3">Waste Photo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {request.items.map((item) => (
                <tr key={item.categoryId}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[var(--foreground)]">
                      {item.categoryName}
                    </p>
                    {item.description && (
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--muted-foreground)]">
                    BDT {item.unitPricePerKgBdt}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                    {item.estimatedWeightKg} kg
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                    {item.actualWeightKg !== null
                      ? `${item.actualWeightKg} kg`
                      : "Pending"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                    {item.actualLineFeeBdt !== null
                      ? `BDT ${item.actualLineFeeBdt}`
                      : `Est. BDT ${item.estimatedLineFeeBdt}`}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        item.processingStatus === "PROCESSED"
                          ? "active"
                          : "inactive"
                      }
                    >
                      {item.processingStatus}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    {item.wasteImageUrl ? (
                      <a
                        href={item.wasteImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block overflow-hidden rounded-lg border border-[var(--border)]"
                      >
                        <Image
                          src={item.wasteImageUrl}
                          alt={`${item.categoryName} photo`}
                          width={56}
                          height={40}
                          className="h-10 w-14 object-cover"
                        />
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--muted-foreground)]">
                        None
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Collection Notes & Recycling Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Collection notes
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            {request.collectionNotes ?? "No collection notes recorded yet."}
          </p>
          {request.collectionProofUrl && (
            <div className="pt-2">
              <a
                href={request.collectionProofUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[var(--primary)] underline"
              >
                View collection proof image
              </a>
            </div>
          )}
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Recycling summary
          </h2>
          {request.recyclingSummary.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              Recycling sorting records will appear here after collection and
              processing are completed.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {request.recyclingSummary.map((rec) => (
                <li
                  key={rec.categoryId}
                  className="rounded-lg border border-[var(--border)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--foreground)]">
                      {rec.recyclingCenterName ?? "Sorting record"}
                    </span>
                    <Badge
                      variant={
                        rec.processingStatus === "PROCESSED"
                          ? "active"
                          : "inactive"
                      }
                    >
                      {rec.processingStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs tabular-nums text-[var(--muted-foreground)]">
                    Actual: {rec.actualWeightKg} kg • Recyclable:{" "}
                    {rec.recyclableWeightKg} kg • Non-recyclable:{" "}
                    {rec.nonRecyclableWeightKg} kg
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Dialog
        open={cancelOpen}
        onClose={() => {
          if (!cancelling) setCancelOpen(false);
        }}
        title="Cancel collection request?"
        description={`Request ${request.requestNumber} will be cancelled before collection starts.`}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Reason (optional)</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={500}
              placeholder="Share why you are cancelling this pickup"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={cancelling}
            >
              Keep Request
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleConfirmCancel()}
              disabled={cancelling}
            >
              {cancelling && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
