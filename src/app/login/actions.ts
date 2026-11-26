"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword, requestPasswordReset, resetPassword } from "@/lib/passwords";
import { isStaff } from "@/lib/roles";
import { AppError } from "@/lib/errors";

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(120);
const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(200)
  .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Use at least one letter and one number");

export type LoginState = { error?: string; ok?: string };

/** Only allow same-site relative redirects after sign-in. */
function safeCallback(url?: string) {
  return url && url.startsWith("/") && !url.startsWith("//") && !/^\/(admin|delivery)/.test(url) ? url : "/account";
}

/** Customer email + password sign-in. */
export async function signInWithPassword(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const parsed = z
    .object({ email, password: z.string().min(1, "Enter your password").max(200), callbackUrl: z.string().max(200).optional() })
    .safeParse({ email: fd.get("email"), password: fd.get("password"), callbackUrl: fd.get("callbackUrl") || undefined });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  try {
    await signIn("customer-password", { email: parsed.data.email, password: parsed.data.password, redirectTo: safeCallback(parsed.data.callbackUrl) });
  } catch (err) {
    if (err instanceof AuthError) return { error: "Incorrect email or password. If you signed in with an email link before, use “Forgot password?” to set one." };
    throw err; // includes Next's redirect on success
  }
  return {};
}

/** New customer account with a password. */
export async function signUp(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const parsed = z
    .object({ name: z.string().trim().min(2, "Enter your name").max(80), email, password: newPassword, callbackUrl: z.string().max(200).optional() })
    .safeParse({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password"), callbackUrl: fd.get("callbackUrl") || undefined });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { name, email: mail, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email: mail } });
  if (existing) {
    // Never set a password on an existing account without proving email ownership.
    return { error: isStaff(existing.role) ? "This email can't be used for a customer account." : "An account with this email already exists. Sign in, or use “Forgot password?”." };
  }
  await db.user.create({ data: { name, email: mail, passwordHash: await hashPassword(password), role: "CUSTOMER" } });
  try {
    await signIn("customer-password", { email: mail, password, redirectTo: safeCallback(parsed.data.callbackUrl) });
  } catch (err) {
    if (err instanceof AuthError) return { error: "Account created — please sign in." };
    throw err;
  }
  return {};
}

/** Passwordless option: email me a sign-in link. */
export async function requestSignInLink(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const parsed = z.object({ email, callbackUrl: z.string().max(200).optional() }).safeParse({ email: fd.get("email"), callbackUrl: fd.get("callbackUrl") || undefined });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const existing = await db.user.findUnique({ where: { email: parsed.data.email }, select: { role: true } });
  if (existing && isStaff(existing.role)) return { error: "This email can't be used to sign in here." };
  try {
    await signIn("email", { email: parsed.data.email, redirectTo: safeCallback(parsed.data.callbackUrl), redirect: false });
  } catch (err) {
    if (err instanceof AuthError) {
      console.error("Sign-in email failed", err);
      return { error: "We couldn't send the sign-in email. Please try again in a moment." };
    }
    throw err;
  }
  redirect(`/login/check-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function forgotPassword(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { error: "Enter a valid email address" };
  try {
    await requestPasswordReset(parsed.data);
  } catch (err) {
    console.error("Password reset email failed", err);
    return { error: "We couldn't send the email right now. Please try again in a moment." };
  }
  // Same message whether or not the account exists.
  return { ok: "If an account exists for that email, we've sent a link to reset your password. It expires in 60 minutes." };
}

export async function resetPasswordAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const parsed = z
    .object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: newPassword, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] })
    .safeParse({ token: fd.get("token"), password: fd.get("password"), confirm: fd.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid reset link." };
  let mail: string;
  try {
    mail = await resetPassword(parsed.data.token, parsed.data.password);
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not reset your password." };
  }
  try {
    await signIn("customer-password", { email: mail, password: parsed.data.password, redirectTo: "/account" });
  } catch (err) {
    if (err instanceof AuthError) return { ok: "Password updated. Please sign in." };
    throw err;
  }
  return {};
}
