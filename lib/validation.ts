import { z } from "zod";

import { priorityOptions } from "@/lib/wishlist";

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const hasPlusPrefix = trimmed.startsWith("+");
  const digitsOnly = trimmed.replace(/\D/g, "");

  return hasPlusPrefix ? `+${digitsOnly}` : digitsOnly;
}

export function isValidPhone(value: string): boolean {
  const normalized = normalizePhone(value);
  const digitCount = normalized.replace(/\D/g, "").length;

  return digitCount >= 10 && digitCount <= 15;
}

const requiredNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name must be 50 characters or less");

const requiredPhoneSchema = z
  .string()
  .trim()
  .min(8, "Mobile number is required")
  .max(20, "Mobile number is too long");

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

export const authRequestSchema = z
  .object({
    name: requiredNameSchema,
    phone: requiredPhoneSchema,
  })
  .superRefine(({ phone }, context) => {
    if (!isValidPhone(phone)) {
      context.addIssue({
        code: "custom",
        message: "Enter a valid mobile number",
        path: ["phone"],
      });
    }
  });

export const authVerifySchema = z
  .object({
    name: requiredNameSchema,
    phone: requiredPhoneSchema,
    otp: z
      .string()
      .trim()
      .length(6, "OTP must be 6 digits")
      .regex(/^\d{6}$/, "OTP must be 6 digits"),
  })
  .superRefine(({ phone }, context) => {
    if (!isValidPhone(phone)) {
      context.addIssue({
        code: "custom",
        message: "Enter a valid mobile number",
        path: ["phone"],
      });
    }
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