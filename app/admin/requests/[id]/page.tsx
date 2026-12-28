"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  User,
  UserCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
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
  adminRequestsApi,
  type AdminRequestDetail,
} from "@/lib/api/admin-requests";
import { PICKUP_TIME_SLOT_LABELS } from "@/lib/api/customer";
import {
  adminOperatorsApi,
  type OperatorAccount,
} from "@/lib/api/master-data";
import {
  adminApproveSchema,
  adminCancelSchema,
  adminReassignSchema,
  adminRejectSchema,
  type AdminApproveFormValues,
  type AdminCancelFormValues,
  type AdminReassignFormValues,
  type AdminRejectFormValues,
} from "@/lib/schemas/admin-requests";
import {
  adminZeroFeeSchema,
  type AdminZeroFeeFormValues,
} from "@/lib/schemas/operator";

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

type ModalMode = "approve" | "reassign" | "reject" | "cancel" | "zeroFee" | null;

export default function AdminRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<AdminRequestDetail | null>(null);
  const [operators, setOperators] = useState<OperatorAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [submitting, setSubmitting] = useState(false);

  const approveForm = useForm<AdminApproveFormValues>({
    resolver: zodResolver(adminApproveSchema),
    defaultValues: { operatorId: "", note: "" },
  });
  const reassignForm = useForm<AdminReassignFormValues>({
    resolver: zodResolver(adminReassignSchema),
    defaultValues: { operatorId: "", reason: "" },
  });
  const rejectForm = useForm<AdminRejectFormValues>({
    resolver: zodResolver(adminRejectSchema),
    defaultValues: { reason: "" },
  });
  const cancelForm = useForm<AdminCancelFormValues>({
    resolver: zodResolver(adminCancelSchema),
    defaultValues: { reason: "" },
  });
  const zeroFeeForm = useForm<AdminZeroFeeFormValues>({
    resolver: zodResolver(adminZeroFeeSchema),
    defaultValues: { decision: "WAIVED_FOR_RECYCLING", reason: "" },
  });

  useEffect(() => {
    if (!requestId) return;
    let active = true;
    Promise.all([
      adminRequestsApi.getById(requestId),
      adminOperatorsApi.list({ isActive: true, pageSize: 100 }),
    ])
      .then(([reqRes, opRes]) => {
        if (!active) return;
        setRequest(reqRes.request);
        setOperators(opRes.data);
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

  const reassignableOperators = useMemo(
    () => operators.filter((op) => op.id !== request?.operator?.id),
    [operators, request?.operator?.id]
  );

  const closeModal = () => {
    if (submitting) return;
    setModalMode(null);
    setActionError(null);
  };

  const openModal = (mode: Exclude<ModalMode, null>) => {
    setSuccess(null);
    setActionError(null);
    if (mode === "approve") approveForm.reset({ operatorId: "", note: "" });
    if (mode === "reassign") reassignForm.reset({ operatorId: "", reason: "" });
    if (mode === "reject") rejectForm.reset({ reason: "" });
    if (mode === "cancel") cancelForm.reset({ reason: "" });
    if (mode === "zeroFee") {
      zeroFeeForm.reset({ decision: "WAIVED_FOR_RECYCLING", reason: "" });
    }
    setModalMode(mode);
  };

  const onApprove = async (values: AdminApproveFormValues) => {
    if (!request) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await adminRequestsApi.approve(request.id, {
        operatorId: values.operatorId,
        note: values.note?.trim() || null,
      });
      setRequest(res.request);
      setModalMode(null);
      setSuccess("Request approved and Operator assigned.");
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not approve request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onReassign = async (values: AdminReassignFormValues) => {
    if (!request) return;
    const wasScheduled = request.requestStatus === "SCHEDULED";
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await adminRequestsApi.reassign(request.id, {
        operatorId: values.operatorId,
        reason: values.reason?.trim() || null,
      });
      setRequest(res.request);
      setModalMode(null);
      setSuccess(
        wasScheduled
          ? "Operator reassigned. Status reset to APPROVED and confirmed schedule cleared for re-scheduling."
          : "Operator reassigned successfully."
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not reassign Operator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onReject = async (values: AdminRejectFormValues) => {
    if (!request) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await adminRequestsApi.reject(request.id, {
        reason: values.reason.trim(),
      });
      setRequest(res.request);
      setModalMode(null);
      setSuccess("Request rejected and reason saved.");
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not reject request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onCancel = async (values: AdminCancelFormValues) => {
    if (!request) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await adminRequestsApi.cancel(request.id, {
        reason: values.reason?.trim() || null,
      });
      setRequest(res.request);
      setModalMode(null);
      setSuccess("Request cancelled before collection.");
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not cancel request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onZeroFee = async (values: AdminZeroFeeFormValues) => {
    if (!request) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await adminRequestsApi.resolveZeroFee(request.id, {
        decision: values.decision,
        reason: values.reason.trim(),
      });
      setRequest(res.request);
      setModalMode(null);
      setSuccess(
        values.decision === "WAIVED_FOR_RECYCLING"
          ? "Zero-fee request waived for recycling (remains AWAITING_PAYMENT + UNPAID, no payment document created)."
          : "Zero-fee request cancelled while preserving collected weight."
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not resolve zero-fee request."
      );
    } finally {
      setSubmitting(false);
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
        <Link href="/admin/requests">
          <Button variant="outline">Back to Collection Requests</Button>
        </Link>
      </Card>
    );
  }

  const canResolveZeroFee =
    request.requestStatus === "AWAITING_PAYMENT" &&
    request.paymentStatus === "UNPAID" &&
    (request.totalActualWeightGrams ?? 0) > 0 &&
    request.finalFeeMinor === 0 &&
    request.zeroFeeResolution === null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/requests"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Collection Requests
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

        <div className="flex flex-wrap gap-2">
          {request.canAdminApprove && (
            <Button onClick={() => openModal("approve")}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Approve &amp; Assign
            </Button>
          )}
          {request.canAdminReassign && (
            <Button variant="outline" onClick={() => openModal("reassign")}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reassign Operator
            </Button>
          )}
          {request.canAdminReject && (
            <Button variant="danger" onClick={() => openModal("reject")}>
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Reject
            </Button>
          )}
          {request.canAdminCancel && (
            <Button variant="outline" onClick={() => openModal("cancel")}>
              Cancel Request
            </Button>
          )}
          {canResolveZeroFee && (
            <Button onClick={() => openModal("zeroFee")}>
              Resolve Zero-Fee
            </Button>
          )}
        </div>
      </div>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
        >
          {success}
        </div>
      )}

      {(request.requestStatus === "REJECTED" ||
        request.requestStatus === "CANCELLED") && (
        <Card className="border-[var(--danger)]/25 bg-[var(--danger-surface)]/50 p-4 text-sm">
          <p className="font-semibold text-[var(--danger)]">
            {request.requestStatus === "REJECTED"
              ? "Request rejected"
              : "Request cancelled"}
          </p>
          <p className="mt-1 text-[var(--foreground)]">
            {request.requestStatus === "REJECTED"
              ? request.rejectionReason ?? "Rejected by Admin."
              : request.cancellationReason ??
                "Cancelled before collection started."}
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <User className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            Customer
          </div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {request.customer.name}
          </p>
          <p className="break-all text-xs text-[var(--muted-foreground)]">
            {request.customer.email}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Phone: {request.customer.phone ?? "Not provided"}
          </p>
        </Card>

        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <UserCheck
              className="h-4 w-4 text-[var(--primary)]"
              aria-hidden="true"
            />
            Assigned Operator
          </div>
          {request.operator ? (
            <>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                {request.operator.name}
              </p>
              <p className="break-all text-xs text-[var(--muted-foreground)]">
                {request.operator.email || "—"}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Phone: {request.operator.phone ?? "Not provided"}
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              Not assigned yet
            </p>
          )}
        </Card>

        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <MapPin
              className="h-4 w-4 text-[var(--primary)]"
              aria-hidden="true"
            />
            Pickup address
          </div>
          <p className="text-sm font-medium text-[var(--foreground)]">
            {request.pickupAddress}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {request.areaName}, {request.areaCity}
          </p>
          {request.instructions && (
            <p className="text-xs text-[var(--muted-foreground)]">
              Notes: {request.instructions}
            </p>
          )}
        </Card>

        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <CalendarClock
              className="h-4 w-4 text-[var(--primary)]"
              aria-hidden="true"
            />
            Schedule
          </div>
          <p className="text-xs text-[var(--foreground)]">
            <strong>Preferred:</strong> {request.preferredPickupDate} (
            {PICKUP_TIME_SLOT_LABELS[request.preferredTimeSlot]})
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            <strong>Confirmed:</strong>{" "}
            {request.scheduledPickupDate && request.scheduledTimeSlot
              ? `${request.scheduledPickupDate} (${PICKUP_TIME_SLOT_LABELS[request.scheduledTimeSlot]})`
              : "Not scheduled"}
          </p>
        </Card>
      </div>

      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Waste categories &amp; fees
          </h2>
          <div className="flex flex-wrap gap-4 text-xs">
            <span>
              Est. Fee:{" "}
              <strong className="tabular-nums">
                BDT {request.estimatedFeeBdt}
              </strong>
            </span>
            <span>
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
                <th className="px-5 py-3">Photo</th>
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

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Collection notes &amp; proof
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            {request.collectionNotes ?? "No collection notes recorded yet."}
          </p>
          {request.collectionProofUrl && (
            <a
              href={request.collectionProofUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block overflow-hidden rounded-lg border border-[var(--border)]"
            >
              <Image
                src={request.collectionProofUrl}
                alt="Verified collection proof"
                width={180}
                height={120}
                className="h-28 w-44 object-cover"
              />
            </a>
          )}
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Recycling summary
          </h2>
          {request.recyclingSummary.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              No recycling sorting records recorded yet.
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
                      {rec.recyclingCenterName ?? "Internal sorting"}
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

      <Card className="space-y-3 p-5">
        <h2 className="text-base font-semibold text-[var(--foreground)]">
          Audit &amp; status history
        </h2>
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
      </Card>

      {/* Approve & Assign Modal */}
      <Dialog
        open={modalMode === "approve"}
        onClose={closeModal}
        title="Approve & assign Operator"
        description={`Assign an active Operator to ${request.requestNumber} and move it to APPROVED.`}
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={approveForm.handleSubmit(onApprove)}
          className="space-y-4"
        >
          {actionError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {actionError}
            </p>
          )}
          {operators.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--muted)]/40 p-4 text-xs text-[var(--muted-foreground)]">
              No active Operators available.{" "}
              <Link
                href="/admin/operators"
                className="font-medium text-[var(--primary)] underline"
              >
                Create or activate an Operator
              </Link>{" "}
              before approving requests.
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="approve-operator">Active Operator *</Label>
              <select
                id="approve-operator"
                {...approveForm.register("operatorId")}
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <option value="">Select an active Operator</option>
                {operators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name} ({op.email})
                  </option>
                ))}
              </select>
              {approveForm.formState.errors.operatorId && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {approveForm.formState.errors.operatorId.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="approve-note">Approval note (optional)</Label>
            <Textarea
              id="approve-note"
              rows={2}
              maxLength={500}
              placeholder="Optional instructions for the Operator"
              {...approveForm.register("note")}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || operators.length === 0}
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Approval
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Reassign Operator Modal */}
      <Dialog
        open={modalMode === "reassign"}
        onClose={closeModal}
        title="Reassign Operator"
        description={`Select a different active Operator for ${request.requestNumber}.`}
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={reassignForm.handleSubmit(onReassign)}
          className="space-y-4"
        >
          {request.requestStatus === "SCHEDULED" && (
            <div className="rounded-lg border border-[var(--secondary)]/35 bg-[var(--secondary-soft)] px-3 py-2 text-xs text-[var(--secondary-ink)]">
              Reassigning a <strong>SCHEDULED</strong> request atomically resets
              status to <strong>APPROVED</strong> and clears the confirmed
              pickup schedule. The new Operator will need to confirm a new slot.
            </div>
          )}

          {actionError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {actionError}
            </p>
          )}

          {reassignableOperators.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--muted)]/40 p-4 text-xs text-[var(--muted-foreground)]">
              No other active Operators available.{" "}
              <Link
                href="/admin/operators"
                className="font-medium text-[var(--primary)] underline"
              >
                Manage Operators
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="reassign-operator">New active Operator *</Label>
              <select
                id="reassign-operator"
                {...reassignForm.register("operatorId")}
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <option value="">Select a different Operator</option>
                {reassignableOperators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name} ({op.email})
                  </option>
                ))}
              </select>
              {reassignForm.formState.errors.operatorId && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {reassignForm.formState.errors.operatorId.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reassign-reason">Reason (optional)</Label>
            <Textarea
              id="reassign-reason"
              rows={2}
              maxLength={500}
              placeholder="e.g. Operator leave or route rebalancing"
              {...reassignForm.register("reason")}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || reassignableOperators.length === 0}
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Reassignment
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Reject Modal */}
      <Dialog
        open={modalMode === "reject"}
        onClose={closeModal}
        title="Reject collection request"
        description={`Provide a clear reason for rejecting ${request.requestNumber}.`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={rejectForm.handleSubmit(onReject)} className="space-y-4">
          {actionError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {actionError}
            </p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">Rejection reason *</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              maxLength={500}
              placeholder="Explain why this request cannot be fulfilled (min 5 characters)"
              {...rejectForm.register("reason")}
            />
            {rejectForm.formState.errors.reason && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {rejectForm.formState.errors.reason.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal} disabled={submitting}>
              Keep Request
            </Button>
            <Button type="submit" variant="danger" disabled={submitting}>
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Admin Cancel Modal */}
      <Dialog
        open={modalMode === "cancel"}
        onClose={closeModal}
        title="Cancel collection request"
        description={`Cancel ${request.requestNumber} before collection starts.`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={cancelForm.handleSubmit(onCancel)} className="space-y-4">
          {actionError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {actionError}
            </p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="admin-cancel-reason">Reason (optional)</Label>
            <Textarea
              id="admin-cancel-reason"
              rows={3}
              maxLength={500}
              placeholder="Optional cancellation note for the audit log"
              {...cancelForm.register("reason")}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal} disabled={submitting}>
              Keep Request
            </Button>
            <Button type="submit" variant="danger" disabled={submitting}>
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Dialog>

      {/* One-Time Zero-Fee Resolution Modal */}
      <Dialog
        open={modalMode === "zeroFee"}
        onClose={closeModal}
        title="One-time zero-fee resolution"
        description={`Resolve ${request.requestNumber} (positive collected weight, BDT 0.00 final fee). This decision is immutable.`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={zeroFeeForm.handleSubmit(onZeroFee)} className="space-y-4">
          {actionError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {actionError}
            </p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="zero-fee-decision">Decision *</Label>
            <select
              id="zero-fee-decision"
              {...zeroFeeForm.register("decision")}
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              <option value="WAIVED_FOR_RECYCLING">
                WAIVED_FOR_RECYCLING (unlock recycling, no payment doc)
              </option>
              <option value="CANCEL_ZERO_FEE">
                CANCEL_ZERO_FEE (cancel, keep collected weight)
              </option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="zero-fee-reason">Audit reason *</Label>
            <Textarea
              id="zero-fee-reason"
              rows={3}
              maxLength={500}
              placeholder="Explain why this zero-fee request is being resolved"
              {...zeroFeeForm.register("reason")}
            />
            {zeroFeeForm.formState.errors.reason && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {zeroFeeForm.formState.errors.reason.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Confirm Resolution
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
