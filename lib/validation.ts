import { z } from "zod";

import { priorityOptions } from "@/lib/wishlist";

const requiredNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name must be 50 characters or less");

const requiredEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email")
  .max(120, "Email must be 120 characters or less");

const optionalUrlSchema = z
  .string()
  .trim()
  .max(300, "Purchase link must be 300 characters or less")
  .optional()
  .or(z.literal(""))
  .transform((value) => value?.trim() || undefined)
  .refine(
    (value) => !value || z.url().safeParse(value).success,
    "Enter a valid purchase link",
  );

const optionalShortTextSchema = z
  .string()
  .trim()
  .max(60, "Price range must be 60 characters or less")
  .optional()
  .or(z.literal(""))
  .transform((value) => value?.trim() || undefined);

export const emailLoginSchema = z.object({
  name: requiredNameSchema,
  email: requiredEmailSchema,
});

export const wishlistItemSchema = z.object({
  itemName: z
    .string()
    .trim()
    .min(2, "Item name must be at least 2 characters")
    .max(120, "Item name must be 120 characters or less"),
  purchaseLink: optionalUrlSchema,
  priceRange: optionalShortTextSchema,
  priority: z.enum(priorityOptions),
});

export function getValidationErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check your input and try again.";
}