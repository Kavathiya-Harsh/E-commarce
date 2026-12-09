import { z } from "zod";
import { orderStatuses } from "@/lib/order-status";

const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email."));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: emailField,
  password: z.string().min(8, "Use at least 8 characters."),
});
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password."),
});
const imagePathSchema = z
  .string()
  .trim()
  .min(1)
  .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), "Enter a valid image URL or /images/... path.");

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required."),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  price: z.coerce.number().positive("Price must be greater than 0."),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  category: z.string().trim().min(2, "Category is required."),
  subCategory: z.string().trim().min(2, "Sub-category is required."),
  brand: z.string().trim().min(2, "Brand is required."),
  images: z.array(imagePathSchema).min(1, "At least one image is required."),
  variants: z
    .array(z.object({ name: z.string().min(1), value: z.string().min(1), stock: z.coerce.number().int().min(0) }))
    .default([]),
  isActive: z.boolean().optional(),
});
export const checkoutSchema = z.object({ fullName: z.string().min(2), phone: z.string().min(8), addressLine: z.string().min(5), city: z.string().min(2), state: z.string().min(2), pincode: z.string().min(4), paymentMethod: z.literal("COD") });
export const reviewSchema = z.object({ rating: z.coerce.number().int().min(1).max(5), comment: z.string().min(10).max(600) });
export const orderTransitionSchema = z.object({ status: z.enum(orderStatuses), reason: z.string().trim().max(300).optional() });
