"use server";

import bcrypt from "bcryptjs";
import { DatabaseConfigurationError } from "@/lib/mongodb";
import { createUser, findUserByEmail } from "@/lib/user-store";
import { registerSchema } from "@/lib/validations";

export type ActionResult = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  values?: { name?: string; email?: string };
};

export async function registerUser(_: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const rawName = String(formData.get("name") ?? "");
  const rawEmail = String(formData.get("email") ?? "");
  const values = { name: rawName, email: rawEmail };

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      success: false,
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values,
    };
  }

  try {
    const exists = await findUserByEmail(parsed.data.email);
    if (exists) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["Use another email or sign in."] },
        values,
      };
    }

    await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: await bcrypt.hash(parsed.data.password, 12),
      role: "USER",
    });

    return {
      success: true,
      message: "Account created! Signing you in…",
      values: { email: parsed.data.email },
    };
  } catch (error) {
    if (error instanceof DatabaseConfigurationError) {
      return {
        success: false,
        message: "Database is not configured. Please check MONGODB_URI.",
        values,
      };
    }
    if (error instanceof Error && (error.message === "DUPLICATE_EMAIL" || error.message.includes("E11000"))) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["Use another email or sign in."] },
        values,
      };
    }
    return {
      success: false,
      message: "We could not create your account right now. Please try again.",
      values,
    };
  }
}
