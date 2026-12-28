"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/shared/image-uploader";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  customerApi,
  PICKUP_TIME_SLOT_LABELS,
  PICKUP_TIME_SLOTS,
  type RequestDetail,
} from "@/lib/api/customer";
import {
  publicCatalogApi,
  type PublicArea,
  type PublicCategory,
} from "@/lib/api/public";
import {
  calculateLineFeeMinor,
  getDhakaTodayDateString,
  gramsToKgString,
  kgInputToGrams,
  MAX_ESTIMATED_WEIGHT_GRAMS,
  MIN_ESTIMATED_WEIGHT_GRAMS,
  minorToBdtString,
  pickupInfoSchema,
  type PickupInfoValues,
} from "@/lib/schemas/request";
import { cn } from "@/lib/utils";

interface DraftItemState {
  estimatedWeightKg: string;
  description: string;
  wasteImage: { url: string; publicId: string | null } | null;
}

const STEPS = [
  { num: 1, label: "Categories" },
  { num: 2, label: "Quantities" },
  { num: 3, label: "Pickup Info" },
  { num: 4, label: "Review" },
  { num: 5, label: "Submitted" },
] as const;

function RequestPickupWizardInner() {
  const searchParams = useSearchParams();
  const preselectSlug = searchParams.get("category")?.trim().toLowerCase() ?? "";

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [areas, setAreas] = useState<PublicArea[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draftItems, setDraftItems] = useState<Record<string, DraftItemState>>({});
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<RequestDetail | null>(null);

  const dhakaToday = useMemo(() => getDhakaTodayDateString(), []);

  const form = useForm<PickupInfoValues>({
    resolver: zodResolver(pickupInfoSchema),
    defaultValues: {
      areaId: "",
      pickupAddress: "",
      preferredPickupDate: dhakaToday,
      preferredTimeSlot: PICKUP_TIME_SLOTS[0],
      instructions: "",
    },
  });

  const watchedPickup = useWatch({ control: form.control });

  useEffect(() => {
    let active = true;
    Promise.all([
      publicCatalogApi.getCategories(),
      publicCatalogApi.getAreas(),
    ])
      .then(([catRes, areaRes]) => {
        if (!active) return;
        setCategories(catRes.data);
        setAreas(areaRes.data);
        if (preselectSlug) {
          const match = catRes.data.find(
            (c) => c.slug.toLowerCase() === preselectSlug
          );
          if (match) {
            setSelectedIds([match.id]);
            setDraftItems({
              [match.id]: {
                estimatedWeightKg: "1",
                description: "",
                wasteImage: null,
              },
            });
          }
        }
        setCatalogError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setCatalogError(
          err instanceof Error
            ? err.message
            : "Could not load active waste categories and service areas."
        );
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });

    return () => {
      active = false;
    };
  }, [preselectSlug]);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );
  const selectedCategories = useMemo(
    () =>
      selectedIds
        .map((id) => categoryMap.get(id))
        .filter((c): c is PublicCategory => Boolean(c)),
    [categoryMap, selectedIds]
  );
  const selectedArea = useMemo(
    () => areas.find((a) => a.id === watchedPickup.areaId) ?? null,
    [areas, watchedPickup.areaId]
  );

  const totals = useMemo(() => {
    let totalGrams = 0;
    let totalFeeMinor = 0;
    const perItem: Record<string, { grams: number | null; feeMinor: number; error: string | null }> = {};

    for (const cat of selectedCategories) {
      const raw = draftItems[cat.id]?.estimatedWeightKg ?? "";
      const grams = kgInputToGrams(raw);
      if (raw.trim() === "") {
        perItem[cat.id] = {
          grams: null,
          feeMinor: 0,
          error: "Enter an estimated weight in kg.",
        };
      } else if (grams === null) {
        perItem[cat.id] = {
          grams: null,
          feeMinor: 0,
          error: "Use a positive number with up to 3 decimal places.",
        };
      } else if (grams < MIN_ESTIMATED_WEIGHT_GRAMS) {
        perItem[cat.id] = {
          grams,
          feeMinor: 0,
          error: "Minimum estimated weight is 0.01 kg.",
        };
      } else if (grams > MAX_ESTIMATED_WEIGHT_GRAMS) {
        perItem[cat.id] = {
          grams,
          feeMinor: 0,
          error: "Maximum estimated weight is 10,000 kg.",
        };
      } else {
        const feeMinor = calculateLineFeeMinor(grams, cat.pricePerKgMinor);
        totalGrams += grams;
        totalFeeMinor += feeMinor;
        perItem[cat.id] = { grams, feeMinor, error: null };
      }
    }

    return { totalGrams, totalFeeMinor, perItem };
  }, [draftItems, selectedCategories]);

  const toggleCategory = (id: string) => {
    setStepError(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
    setDraftItems((prev) => {
      if (prev[id]) return prev;
      return {
        ...prev,
        [id]: { estimatedWeightKg: "1", description: "", wasteImage: null },
      };
    });
  };

  const updateDraftItem = (
    id: string,
    patch: Partial<DraftItemState>
  ) => {
    setStepError(null);
    setDraftItems((prev) => {
      const current = prev[id] ?? {
        estimatedWeightKg: "1",
        description: "",
        wasteImage: null,
      };
      return {
        ...prev,
        [id]: { ...current, ...patch },
      };
    });
  };

  const handleNext = async () => {
    setStepError(null);
    setSubmitError(null);

    if (step === 1) {
      if (selectedCategories.length === 0) {
        setStepError("Select at least one active waste category to continue.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      for (const cat of selectedCategories) {
        const check = totals.perItem[cat.id];
        if (!check || check.error || check.grams === null) {
          setStepError(
            `${cat.name}: ${check?.error ?? "Enter a valid estimated weight."}`
          );
          return;
        }
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      const valid = await form.trigger();
      if (!valid) return;
      setStep(4);
    }
  };

  const handleSubmitRequest = async () => {
    setSubmitError(null);
    const valid = await form.trigger();
    if (!valid) {
      setStep(3);
      return;
    }

    const values = form.getValues();
    setSubmitting(true);
    try {
      const res = await customerApi.createRequest({
        items: selectedCategories.map((cat) => {
          const item = draftItems[cat.id];
          return {
            categoryId: cat.id,
            estimatedWeightKg: (item?.estimatedWeightKg ?? "").trim(),
            description: item?.description.trim() || null,
            wasteImageUrl: item?.wasteImage?.url ?? null,
            wasteImagePublicId: item?.wasteImage?.publicId ?? null,
          };
        }),
        areaId: values.areaId,
        pickupAddress: values.pickupAddress.trim(),
        preferredPickupDate: values.preferredPickupDate,
        preferredTimeSlot: values.preferredTimeSlot,
        instructions: values.instructions?.trim() || null,
      });

      setCreatedRequest(res.request);
      setStep(5);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not submit your collection request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (catalogLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading active categories and service areas...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Request Waste Collection
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Select waste categories, provide estimated weights, and choose your
          preferred pickup schedule. Estimated fees are recalculated from actual
          collected weight after pickup.
        </p>
      </div>

      {/* Stepper */}
      <ol
        aria-label="Request pickup steps"
        className="grid grid-cols-5 gap-2"
      >
        {STEPS.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <li
              key={s.num}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center text-xs font-medium",
                isCurrent
                  ? "border-[var(--primary)] bg-[var(--primary)]/8 text-[var(--primary)]"
                  : isDone
                    ? "border-[var(--primary)]/30 bg-[var(--success-surface)] text-[var(--success)]"
                    : "border-[var(--border)] bg-white text-[var(--muted-foreground)]"
              )}
            >
              <span className="tabular-nums">{s.num}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </li>
          );
        })}
      </ol>

      {catalogError && (
        <Card className="border-[var(--danger)]/30 bg-[var(--danger-surface)] p-4 text-sm text-[var(--danger)]">
          {catalogError}
        </Card>
      )}

      {stepError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {stepError}
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {submitError}
        </div>
      )}

      {/* Step 1: Select Waste Categories */}
      {step === 1 && (
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Step 1: Select Waste Categories
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Choose one or more active categories for this pickup request.
            </p>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--muted)]/40 p-8 text-center">
              <Package
                className="mx-auto mb-2 h-6 w-6 text-[var(--muted-foreground)]"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[var(--foreground)]">
                No active waste categories are published yet
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Please check back once the Admin activates waste categories.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((cat) => {
                const selected = selectedIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                      selected
                        ? "border-[var(--primary)] bg-[var(--primary)]/5 ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-white hover:border-[var(--border-strong)]"
                    )}
                  >
                    <div className="relative aspect-[16/9] w-full bg-[var(--muted)]">
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 380px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--foreground)]">
                          {cat.name}
                        </span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--primary)]">
                          BDT {cat.pricePerKgBdt}/kg
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs text-[var(--muted-foreground)]">
                        {cat.description}
                      </p>
                      <p className="mt-auto pt-1 text-xs font-medium text-[var(--primary)]">
                        {selected ? "Selected ✓" : "Click to select"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="text-xs text-[var(--muted-foreground)]">
              {selectedCategories.length} selected
            </span>
            <Button
              onClick={() => void handleNext()}
              disabled={categories.length === 0}
            >
              Next: Estimated Quantities
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Estimated Quantities */}
      {step === 2 && (
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Step 2: Enter Estimated Waste Quantity
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Enter estimated weight (0.01 kg to 10,000 kg, up to 3 decimals)
              for planning. Actual weights will be recorded by the Operator upon
              collection.
            </p>
          </div>

          <div className="space-y-4">
            {selectedCategories.map((cat) => {
              const item = draftItems[cat.id] ?? {
                estimatedWeightKg: "1",
                description: "",
                wasteImage: null,
              };
              const check = totals.perItem[cat.id];
              return (
                <div
                  key={cat.id}
                  className="space-y-4 rounded-xl border border-[var(--border)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--foreground)]">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Collection fee rate: BDT {cat.pricePerKgBdt} / kg
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-[var(--primary)]">
                      Est. BDT {minorToBdtString(check?.feeMinor ?? 0)}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`weight-${cat.id}`}>
                        Estimated weight (kg) *
                      </Label>
                      <Input
                        id={`weight-${cat.id}`}
                        type="text"
                        inputMode="decimal"
                        placeholder="e.g. 2.5"
                        value={item.estimatedWeightKg}
                        onChange={(e) =>
                          updateDraftItem(cat.id, {
                            estimatedWeightKg: e.target.value,
                          })
                        }
                      />
                      {check?.error && (
                        <p className="text-xs font-medium text-[var(--danger)]">
                          {check.error}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`desc-${cat.id}`}>
                        Item notes (optional)
                      </Label>
                      <Input
                        id={`desc-${cat.id}`}
                        type="text"
                        maxLength={500}
                        placeholder="e.g. Clean rinsed bottles in 2 bags"
                        value={item.description}
                        onChange={(e) =>
                          updateDraftItem(cat.id, { description: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <ImageUploader
                    folder="waste"
                    label="Waste photo (optional)"
                    value={item.wasteImage}
                    onChange={(img) => updateDraftItem(cat.id, { wasteImage: img })}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--muted)]/55 px-4 py-3 text-sm">
            <span className="text-[var(--muted-foreground)]">
              Estimated total weight:{" "}
              <strong className="tabular-nums text-[var(--foreground)]">
                {gramsToKgString(totals.totalGrams)} kg
              </strong>
            </span>
            <span className="text-[var(--muted-foreground)]">
              Estimated fee:{" "}
              <strong className="tabular-nums text-[var(--primary)]">
                BDT {minorToBdtString(totals.totalFeeMinor)}
              </strong>
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
            <Button onClick={() => void handleNext()}>
              Next: Pickup Information
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Pickup Information */}
      {step === 3 && (
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Step 3: Pickup Information
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Provide your pickup address, an active service area, and your
              preferred date and time window (Bangladesh time).
            </p>
          </div>

          {areas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--muted)]/40 p-8 text-center">
              <MapPin
                className="mx-auto mb-2 h-6 w-6 text-[var(--muted-foreground)]"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[var(--foreground)]">
                No active service areas are published yet
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Pickup requests require an Admin-activated service area.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="areaId">Active service area *</Label>
                  <select
                    id="areaId"
                    {...form.register("areaId")}
                    className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                  >
                    <option value="">Select a service area</option>
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}, {area.city}
                      </option>
                    ))}
                  </select>
                  {form.formState.errors.areaId && (
                    <p className="text-xs font-medium text-[var(--danger)]">
                      {form.formState.errors.areaId.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="preferredPickupDate">
                    Preferred pickup date *
                  </Label>
                  <Input
                    id="preferredPickupDate"
                    type="date"
                    min={dhakaToday}
                    {...form.register("preferredPickupDate")}
                  />
                  {form.formState.errors.preferredPickupDate && (
                    <p className="text-xs font-medium text-[var(--danger)]">
                      {form.formState.errors.preferredPickupDate.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pickupAddress">Pickup address *</Label>
                <Input
                  id="pickupAddress"
                  placeholder="House, road, flat/floor number, and landmark"
                  {...form.register("pickupAddress")}
                />
                {form.formState.errors.pickupAddress && (
                  <p className="text-xs font-medium text-[var(--danger)]">
                    {form.formState.errors.pickupAddress.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preferredTimeSlot">Preferred time slot *</Label>
                <select
                  id="preferredTimeSlot"
                  {...form.register("preferredTimeSlot")}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  {PICKUP_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {PICKUP_TIME_SLOT_LABELS[slot]}
                    </option>
                  ))}
                </select>
                {form.formState.errors.preferredTimeSlot && (
                  <p className="text-xs font-medium text-[var(--danger)]">
                    {form.formState.errors.preferredTimeSlot.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="instructions">
                  Additional instructions (optional)
                </Label>
                <Textarea
                  id="instructions"
                  rows={3}
                  maxLength={500}
                  placeholder="Gate access details, parking notes, or contact preferences"
                  {...form.register("instructions")}
                />
                {form.formState.errors.instructions && (
                  <p className="text-xs font-medium text-[var(--danger)]">
                    {form.formState.errors.instructions.message}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <Button variant="outline" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
            <Button
              onClick={() => void handleNext()}
              disabled={areas.length === 0}
            >
              Next: Review Request
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Step 4: Review Request
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Confirm your details before submitting. Final fee is calculated
              automatically on the backend after the Operator records actual
              collected weights.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-medium text-[var(--muted-foreground)]">
                <tr>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Est. Weight</th>
                  <th className="px-4 py-2.5">Unit Price</th>
                  <th className="px-4 py-2.5 text-right">Est. Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {selectedCategories.map((cat) => {
                  const check = totals.perItem[cat.id];
                  return (
                    <tr key={cat.id}>
                      <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                        {cat.name}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[var(--muted-foreground)]">
                        {gramsToKgString(check?.grams ?? 0)} kg
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[var(--muted-foreground)]">
                        BDT {cat.pricePerKgBdt}/kg
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--foreground)]">
                        BDT {minorToBdtString(check?.feeMinor ?? 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t border-[var(--border)] bg-[var(--muted)]/30">
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--foreground)]">
                    Total estimate
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {gramsToKgString(totals.totalGrams)} kg
                  </td>
                  <td />
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--primary)]">
                    BDT {minorToBdtString(totals.totalFeeMinor)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[var(--muted-foreground)]">
                Service area
              </p>
              <p className="font-medium text-[var(--foreground)]">
                {selectedArea
                  ? `${selectedArea.name}, ${selectedArea.city}`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--muted-foreground)]">
                Preferred pickup
              </p>
              <p className="font-medium text-[var(--foreground)]">
                {watchedPickup.preferredPickupDate} •{" "}
                {watchedPickup.preferredTimeSlot
                  ? PICKUP_TIME_SLOT_LABELS[watchedPickup.preferredTimeSlot]
                  : ""}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-[var(--muted-foreground)]">
                Pickup address
              </p>
              <p className="font-medium text-[var(--foreground)]">
                {watchedPickup.pickupAddress}
              </p>
            </div>
            {watchedPickup.instructions && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Instructions
                </p>
                <p className="text-[var(--foreground)]">
                  {watchedPickup.instructions}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(3)}
              disabled={submitting}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
            <Button
              onClick={() => void handleSubmitRequest()}
              disabled={submitting}
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {submitting ? "Submitting request..." : "Submit Collection Request"}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 5: Confirmation */}
      {step === 5 && createdRequest && (
        <Card className="space-y-5 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--success-surface)] text-[var(--success)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Collection request submitted
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Your request is now queued for Admin review and Operator
              assignment.
            </p>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/35 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Request No.</span>
              <span className="font-semibold tabular-nums text-[var(--foreground)]">
                {createdRequest.requestNumber}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">
                Request Status
              </span>
              <RequestStatusBadge status={createdRequest.requestStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">
                Payment Status
              </span>
              <PaymentStatusBadge status={createdRequest.paymentStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">
                Estimated Fee
              </span>
              <span className="font-semibold tabular-nums text-[var(--primary)]">
                BDT {createdRequest.estimatedFeeBdt}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href={`/dashboard/requests/${createdRequest.id}`}>
              <Button>View Request Details</Button>
            </Link>
            <Link href="/dashboard/requests">
              <Button variant="outline">Go to My Requests</Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function RequestPickupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Preparing pickup form...
        </div>
      }
    >
      <RequestPickupWizardInner />
    </Suspense>
  );
}
