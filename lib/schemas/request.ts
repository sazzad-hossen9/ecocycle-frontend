import { z } from "zod";
import { PICKUP_TIME_SLOTS } from "@/lib/api/customer";

export const MIN_ESTIMATED_WEIGHT_GRAMS = 10; // 0.01 kg
export const MAX_ESTIMATED_WEIGHT_GRAMS = 10_000_000; // 10,000 kg
export const BANGLADESH_TIMEZONE = "Asia/Dhaka";

export function kgInputToGrams(value: string): number | null {
  const raw = value.trim();
  if (!/^\d+(\.\d{1,3})?$/.test(raw)) {
    return null;
  }
  const [wholePart = "0", fracPart = ""] = raw.split(".");
  const paddedFrac = fracPart.padEnd(3, "0");
  const grams = BigInt(wholePart) * 1000n + BigInt(paddedFrac);
  if (grams < 0n || grams > BigInt(Number.MAX_SAFE_INTEGER)) {
    return null;
  }
  return Number(grams);
}

export function gramsToKgString(grams: number): string {
  const safe = Math.max(0, Math.round(grams));
  const whole = Math.floor(safe / 1000);
  const frac = String(safe % 1000).padStart(3, "0").replace(/0+$/, "");
  return frac.length > 0 ? `${whole}.${frac}` : String(whole);
}

export function calculateLineFeeMinor(
  grams: number,
  unitPricePerKgMinor: number
): number {
  if (
    !Number.isSafeInteger(grams) ||
    grams < 0 ||
    !Number.isSafeInteger(unitPricePerKgMinor) ||
    unitPricePerKgMinor < 0
  ) {
    return 0;
  }
  return Number((BigInt(grams) * BigInt(unitPricePerKgMinor) + 500n) / 1000n);
}

export function minorToBdtString(amountMinor: number): string {
  const safe = Math.max(0, Math.round(amountMinor));
  const whole = Math.floor(safe / 100);
  const frac = String(safe % 100).padStart(2, "0");
  return `${whole}.${frac}`;
}

export function getDhakaTodayDateString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BANGLADESH_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidCalendarDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [yStr, mStr, dStr] = value.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const pickupInfoSchema = z.object({
  areaId: z.string().trim().min(1, "Select an active service area."),
  pickupAddress: z
    .string()
    .trim()
    .min(5, "Pickup address must be at least 5 characters.")
    .max(300, "Pickup address must be 300 characters or fewer."),
  preferredPickupDate: z
    .string()
    .trim()
    .refine(isValidCalendarDateString, "Select a valid calendar date.")
    .refine(
      (dateStr) => dateStr >= getDhakaTodayDateString(),
      "Pickup date cannot be in the past (Bangladesh time)."
    ),
  preferredTimeSlot: z.enum(PICKUP_TIME_SLOTS, {
    message: "Select a preferred time slot.",
  }),
  instructions: z
    .string()
    .trim()
    .max(500, "Instructions must be 500 characters or fewer.")
    .optional(),
});

export type PickupInfoValues = z.infer<typeof pickupInfoSchema>;

export const customerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (val.length >= 7 && val.length <= 20 && /^[0-9+\-\s()]+$/.test(val)),
      "Enter a valid phone number (7–20 digits)."
    ),
});

export type CustomerProfileValues = z.infer<typeof customerProfileSchema>;
