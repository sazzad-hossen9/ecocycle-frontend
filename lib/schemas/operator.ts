import { z } from "zod";
import { PICKUP_TIME_SLOTS } from "@/lib/api/customer";
import {
  getDhakaTodayDateString,
  isValidCalendarDateString,
} from "@/lib/schemas/request";

export const operatorScheduleSchema = z.object({
  scheduledPickupDate: z
    .string()
    .trim()
    .refine(isValidCalendarDateString, "Select a valid YYYY-MM-DD date.")
    .refine(
      (d) => d >= getDhakaTodayDateString(),
      "Scheduled date cannot be in the past (Bangladesh time)."
    ),
  scheduledTimeSlot: z.enum(PICKUP_TIME_SLOTS, {
    message: "Select a pickup time slot.",
  }),
  note: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or fewer.")
    .optional(),
});

export const adminZeroFeeSchema = z.object({
  decision: z.enum(["WAIVED_FOR_RECYCLING", "CANCEL_ZERO_FEE"], {
    message: "Select a resolution decision.",
  }),
  reason: z
    .string()
    .trim()
    .min(5, "Resolution reason must be at least 5 characters.")
    .max(500, "Resolution reason must be 500 characters or fewer."),
});

export type OperatorScheduleFormValues = z.infer<typeof operatorScheduleSchema>;
export type AdminZeroFeeFormValues = z.infer<typeof adminZeroFeeSchema>;
