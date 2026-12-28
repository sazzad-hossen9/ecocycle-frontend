import { z } from "zod";

export function bdtTextToMinor(value: string): number | null {
  const raw = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const [whole = "0", frac = ""] = raw.split(".");
  const minor = BigInt(whole) * 100n + BigInt(frac.padEnd(2, "0"));
  if (minor < 0n || minor > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(minor);
}

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(80, "Category name must be 80 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(800, "Description must be 800 characters or fewer."),
  acceptedExamplesText: z
    .string()
    .trim()
    .min(2, "Enter at least one accepted waste example (comma-separated)."),
  pricePerKgBdt: z
    .string()
    .trim()
    .refine(
      (val) => bdtTextToMinor(val) !== null,
      "Enter a valid non-negative price (max 2 decimal places)."
    ),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Upload a category image.")
    .refine((val) => val.startsWith("https://"), "Image URL must use https://."),
  imagePublicId: z.string().nullable().optional(),
  isActive: z.boolean(),
});

export const areaFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Area name must be at least 2 characters.")
    .max(80, "Area name must be 80 characters or fewer."),
  city: z
    .string()
    .trim()
    .min(2, "City or district must be at least 2 characters.")
    .max(80, "City or district must be 80 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters.")
    .max(500, "Description must be 500 characters or fewer."),
  isActive: z.boolean(),
});

export const recyclingCenterFormSchema = z.object({
  name: z.string().trim().min(2, "Center name must be at least 2 characters.").max(100),
  city: z.string().trim().min(2, "City is required.").max(80),
  address: z.string().trim().min(5, "Address must be at least 5 characters.").max(250),
  contactPhone: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        (val.length >= 7 && val.length <= 20 && /^[0-9+\-\s()]+$/.test(val)),
      "Enter a valid phone number or leave blank."
    ),
  acceptedCategoryIds: z.array(z.string()),
  isActive: z.boolean(),
});

export const createOperatorFormSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Use digits, spaces, +, -, or parentheses only."),
  password: z
    .string()
    .min(8, "Temporary password must be at least 8 characters.")
    .max(128),
});

export const editOperatorFormSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  phone: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        (val.length >= 7 && val.length <= 20 && /^[0-9+\-\s()]+$/.test(val)),
      "Enter a valid phone number or leave blank."
    ),
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type AreaFormValues = z.infer<typeof areaFormSchema>;
export type RecyclingCenterFormValues = z.infer<typeof recyclingCenterFormSchema>;
export type CreateOperatorFormValues = z.infer<typeof createOperatorFormSchema>;
export type EditOperatorFormValues = z.infer<typeof editOperatorFormSchema>;
