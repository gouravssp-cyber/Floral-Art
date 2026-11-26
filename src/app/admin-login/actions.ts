"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn } from "@/lib/auth";

export type AdminLoginState = { error?: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
  password: z.string().min(1, "Enter your password").max(200),
  callbackUrl: z.string().max(200).optional(),
});

/** Only back-office destinations are allowed after a staff sign-in. */
function safeStaffCallback(url?: string) {
  return url && /^\/(admin|delivery)(\/|$)/.test(url) ? url : "/admin";
}

export async function adminSignIn(_prev: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    callbackUrl: formData.get("callbackUrl") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  try {
    // On success this throws Next's redirect, which must propagate. Middleware then routes by role.
    await signIn("password", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeStaffCallback(parsed.data.callbackUrl),
    });
  } catch (err) {
    if (err instanceof AuthError) return { error: "Incorrect email or password, or this isn't a staff account." };
    throw err;
  }
  return {};
}
