"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CalendarClock,
  Loader2,
  MapPin,
  RefreshCw,
  Scale,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { ImageUploader } from "@/components/shared/image-uploader";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PICKUP_TIME_SLOT_LABELS,
  PICKUP_TIME_SLOTS,
} from "@/lib/api/customer";
import {
  operatorApi,
  type OperatorRequestDetail,
} from "@/lib/api/operator";
import {
  operatorScheduleSchema,
  type OperatorScheduleFormValues,
} from "@/lib/schemas/operator";
import {
  calculateLineFeeMinor,
  getDhakaTodayDateString,
  gramsToKgString,
  kgInputToGrams,
  MAX_ESTIMATED_WEIGHT_GRAMS,
  minorToBdtString,
} from "@/lib/schemas/request";

export default function OperatorRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<OperatorRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [actualInputs, setActualInputs] = useState<Record<string, string>>({});
  const [proof, setProof] = useState<{ url: string; publicId: string | null } | null>(null);
  const [collectionNotes, setCollectionNotes] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);

  const dhakaToday = useMemo(() => getDhakaTodayDateString(), []);

  const scheduleForm = useForm<OperatorScheduleFormValues>({
    resolver: zodResolver(operatorScheduleSchema),
    defaultValues: {
      scheduledPickupDate: dhakaToday,
      scheduledTimeSlot: PICKUP_TIME_SLOTS[0],
      note: "",
    },
  });

  useEffect(() => {
    if (!requestId) return;
    let active = true;
    operatorApi
      .getAssignedRequest(requestId)
      .then((res) => {
        if (!active) return;
        const doc = res.request;
        setRequest(doc);
        scheduleForm.reset({
          scheduledPickupDate: doc.scheduledPickupDate ?? doc.preferredPickupDate,
          scheduledTimeSlot: doc.scheduledTimeSlot ?? doc.preferredTimeSlot,
          note: "",
        });
        const initialWeights: Record<string, string> = {};
        for (const item of doc.items) {
          initialWeights[item.categoryId] =
            item.actualWeightKg ?? item.estimatedWeightKg;
        }
        setActualInputs(initialWeights);
        setCollectionNotes(doc.collectionNotes ?? "");
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load assigned request."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestId, scheduleForm]);

  const preview = useMemo(() => {
    if (!request) return { totalGrams: 0, totalFeeMinor: 0, hasError: true };
    let totalGrams = 0;
    let totalFeeMinor = 0;
    let hasError = false;
    for (const item of request.items) {
      const raw = actualInputs[item.categoryId] ?? "";
      const grams = kgInputToGrams(raw);
      if (grams === null || grams > MAX_ESTIMATED_WEIGHT_GRAMS) {
        hasError = true;
      } else {
        totalGrams += grams;
        totalFeeMinor += calculateLineFeeMinor(
          grams,
          item.unitPricePerKgMinor
        );
      }
    }
    return { totalGrams, totalFeeMinor, hasError };
  }, [actualInputs, request]);

  const onSaveSchedule = async (values: OperatorScheduleFormValues) => {
    if (!request) return;
    setActionError(null);
    setSuccess(null);
    setSavingSchedule(true);
    try {
      const res = await operatorApi.scheduleRequest(request.id, {
        scheduledPickupDate: values.scheduledPickupDate,
        scheduledTimeSlot: values.scheduledTimeSlot,
        note: values.note?.trim() || null,
      });
      setRequest(res.request);
      scheduleForm.reset({
        scheduledPickupDate:
          res.request.scheduledPickupDate ?? res.request.preferredPickupDate,
        scheduledTimeSlot:
          res.request.scheduledTimeSlot ?? res.request.preferredTimeSlot,
        note: "",
      });
      setSuccess(
        request.requestStatus === "SCHEDULED"
          ? "Pickup schedule updated and logged in history."
          : "Pickup schedule confirmed. Status moved to SCHEDULED."
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not save pickup schedule."
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  const onSubmitCollection = async () => {
    if (!request) return;
    setActionError(null);
    setSuccess(null);

    if (preview.hasError) {
      setActionError(
        "Enter valid non-negative weights (0 to 10,000 kg, max 3 decimals) for every category."
      );
      return;
    }

    setSavingCollection(true);
    try {
      const res = await operatorApi.collectRequest(request.id, {
        items: request.items.map((item) => ({
          categoryId: item.categoryId,
          actualWeightKg: (actualInputs[item.categoryId] ?? "0").trim(),
        })),
        collectionProofUrl: proof?.url ?? null,
        collectionProofPublicId: proof?.publicId ?? null,
        collectionNotes: collectionNotes.trim() || null,
      });
      setRequest(res.request);
      setSuccess(
        res.request.requestStatus === "CANCELLED"
          ? "Total collected weight was 0 kg — request cancelled automatically."
          : `Waste collection saved. Backend calculated final fee: BDT ${res.request.finalFeeBdt}.`
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not record collection."
      );
    } finally {
      setSavingCollection(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading assigned request...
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
          {error ?? "This request is not assigned to your account."}
        </p>
        <Link href="/operator/requests">
          <Button variant="outline">Back to Assigned Requests</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Assigned Requests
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

        {request.isRecyclingEligible && (
          <Link href="/operator/recycling">
            <Button>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Open Recycling Queue
            </Button>
          </Link>
        )}
      </div>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
        >
          {success}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {actionError}
        </div>
      )}

      {/* Step 1: Request Information */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <User className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            Customer
          </div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {request.customer.name}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Phone: {request.customer.phone ?? "Not provided"}
          </p>
        </Card>

        <Card className="space-y-1.5 p-5">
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
            <p className="text-xs text-[var(--muted-foreground)]">
              Notes: {request.instructions}
            </p>
          )}
        </Card>

        <Card className="space-y-1.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
            <CalendarClock className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            Schedule
          </div>
          <p className="text-xs text-[var(--foreground)]">
            <strong>Preferred:</strong> {request.preferredPickupDate} (
            {PICKUP_TIME_SLOT_LABELS[request.preferredTimeSlot]})
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            <strong>Scheduled:</strong>{" "}
            {request.scheduledPickupDate && request.scheduledTimeSlot
              ? `${request.scheduledPickupDate} (${PICKUP_TIME_SLOT_LABELS[request.scheduledTimeSlot]})`
              : "Not confirmed yet"}
          </p>
        </Card>
      </div>

      {/* Step 2: Confirm / Reschedule Pickup */}
      {request.canOperatorSchedule && (
        <Card className="space-y-4 p-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              {request.requestStatus === "SCHEDULED"
                ? "Update Pickup Schedule"
                : "Confirm Pickup Schedule"}
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              {request.requestStatus === "SCHEDULED"
                ? "You may reschedule before collection starts. Each change is audited."
                : "Confirm the pickup date and time slot to move this request to SCHEDULED."}
            </p>
          </div>

          <form
            onSubmit={scheduleForm.handleSubmit(onSaveSchedule)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="scheduledPickupDate">Scheduled date *</Label>
              <Input
                id="scheduledPickupDate"
                type="date"
                min={dhakaToday}
                {...scheduleForm.register("scheduledPickupDate")}
              />
              {scheduleForm.formState.errors.scheduledPickupDate && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {scheduleForm.formState.errors.scheduledPickupDate.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="scheduledTimeSlot">Time slot *</Label>
              <select
                id="scheduledTimeSlot"
                {...scheduleForm.register("scheduledTimeSlot")}
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                {PICKUP_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {PICKUP_TIME_SLOT_LABELS[slot]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="scheduleNote">Schedule note (optional)</Label>
              <Input
                id="scheduleNote"
                maxLength={500}
                placeholder="e.g. Arrival window or reschedule reason"
                {...scheduleForm.register("note")}
              />
            </div>

            <div className="flex justify-end sm:col-span-2">
              <Button type="submit" disabled={savingSchedule}>
                {savingSchedule && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                {request.requestStatus === "SCHEDULED"
                  ? "Update Schedule"
                  : "Confirm Schedule"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Step 3: Record Actual Collection Weights */}
      {request.canOperatorCollect ? (
        <Card className="space-y-5 p-6">
          <div className="flex items-start gap-2.5">
            <Scale className="mt-0.5 h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Record Waste Collection &amp; Actual Weights
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Enter actual collected weight (`0` allowed if a selected
                category was absent). Unit prices are locked and final fee is
                calculated automatically on the backend.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {request.items.map((item) => {
              const raw = actualInputs[item.categoryId] ?? "";
              const g = kgInputToGrams(raw);
              const feeMinor =
                g !== null && g <= MAX_ESTIMATED_WEIGHT_GRAMS
                  ? calculateLineFeeMinor(g, item.unitPricePerKgMinor)
                  : 0;
              return (
                <div
                  key={item.categoryId}
                  className="grid gap-3 rounded-xl border border-[var(--border)] p-4 sm:grid-cols-3 sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {item.categoryName}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Est: {item.estimatedWeightKg} kg • Locked rate: BDT{" "}
                      {item.unitPricePerKgBdt}/kg
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`actual-${item.categoryId}`}>
                      Actual weight (kg) *
                    </Label>
                    <Input
                      id={`actual-${item.categoryId}`}
                      type="text"
                      inputMode="decimal"
                      value={raw}
                      onChange={(e) =>
                        setActualInputs((prev) => ({
                          ...prev,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="text-xs sm:text-right">
                    <p className="text-[var(--muted-foreground)]">
                      Line fee preview
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-[var(--primary)]">
                      BDT {minorToBdtString(feeMinor)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <ImageUploader
              folder="proofs"
              label="Collection proof photo (optional)"
              value={proof}
              onChange={setProof}
            />
            <div className="space-y-1.5">
              <Label htmlFor="collectionNotes">Collection notes (optional)</Label>
              <Textarea
                id="collectionNotes"
                rows={4}
                maxLength={1000}
                placeholder="Notes about condition, contamination, or bags collected"
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--muted)]/50 px-4 py-3 text-sm">
            <span>
              Total preview:{" "}
              <strong className="tabular-nums">
                {gramsToKgString(preview.totalGrams)} kg
              </strong>
            </span>
            <span>
              Estimated final fee (preview only — server computes exact fee):{" "}
              <strong className="tabular-nums text-[var(--primary)]">
                BDT {minorToBdtString(preview.totalFeeMinor)}
              </strong>
            </span>
          </div>

          {!preview.hasError && preview.totalGrams === 0 && (
            <div className="rounded-lg border border-[var(--secondary)]/35 bg-[var(--secondary-soft)] px-3 py-2 text-xs text-[var(--secondary-ink)]">
              Total actual weight is <strong>0 kg</strong>. Submitting will
              cancel this request automatically (no waste collected, no payment
              due).
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={() => void onSubmitCollection()}
              disabled={savingCollection || preview.hasError}
            >
              {savingCollection && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {savingCollection ? "Saving collection..." : "Submit Collection Weights"}
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Waste categories &amp; recorded weights
            </h2>
            <span className="text-xs text-[var(--muted-foreground)]">
              Final fee:{" "}
              <strong className="tabular-nums text-[var(--primary)]">
                {request.finalFeeBdt !== null
                  ? `BDT ${request.finalFeeBdt}`
                  : "Not recorded yet"}
              </strong>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-xs font-medium text-[var(--muted-foreground)]">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3">Rate / kg</th>
                  <th className="px-4 py-3">Est. Weight</th>
                  <th className="px-4 py-3">Actual Weight</th>
                  <th className="px-4 py-3">Line Fee</th>
                  <th className="px-5 py-3">Processing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {request.items.map((item) => (
                  <tr key={item.categoryId}>
                    <td className="px-5 py-3.5 font-medium">
                      {item.categoryName}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-[var(--muted-foreground)]">
                      BDT {item.unitPricePerKgBdt}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {item.estimatedWeightKg} kg
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {item.actualWeightKg !== null
                        ? `${item.actualWeightKg} kg`
                        : "Pending"}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {item.actualLineFeeBdt !== null
                        ? `BDT ${item.actualLineFeeBdt}`
                        : `Est. BDT ${item.estimatedLineFeeBdt}`}
                    </td>
                    <td className="px-5 py-3.5">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
