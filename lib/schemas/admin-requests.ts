import { z } from "zod";

export const adminApproveSchema = z.object({
  operatorId: z.string().trim().min(1, "Select an active Operator."),
  note: z
    .string()
    .trim()
    .max(500, "Approval note must be 500 characters or fewer.")
    .optional(),
});

export const adminRejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Rejection reason must be at least 5 characters.")
    .max(500, "Rejection reason must be 500 characters or fewer."),
});

export const adminReassignSchema = z.object({
  operatorId: z.string().trim().min(1, "Select a different active Operator."),
  reason: z
    .string()
    .trim()
    .max(500, "Reason must be 500 characters or fewer.")
    .optional(),
});

export const adminCancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, "Reason must be 500 characters or fewer.")
    .optional(),
});

export type AdminApproveFormValues = z.infer<typeof adminApproveSchema>;
export type AdminRejectFormValues = z.infer<typeof adminRejectSchema>;
export type AdminReassignFormValues = z.infer<typeof adminReassignSchema>;
export type AdminCancelFormValues = z.infer<typeof adminCancelSchema>;
