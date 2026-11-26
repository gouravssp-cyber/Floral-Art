import "server-only";
import crypto from "node:crypto";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { sendMail } from "@/lib/mail";
import { isStaff } from "@/lib/roles";

const RESET_MINUTES = 60;
const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export const hashPassword = (pw: string) => hash(pw, 12);

/**
 * Sends a password-reset link if a customer account exists. Always resolves the same way,
 * so the form can't be used to discover which emails have accounts.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || isStaff(user.role)) return; // staff reset via Admin → Team

  // One active link at a time; old unused links stop working.
  await db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
  const raw = crypto.randomBytes(32).toString("hex");
  await db.passwordResetToken.create({
    data: { userId: user.id, tokenHash: sha256(raw), expires: new Date(Date.now() + RESET_MINUTES * 60_000) },
  });

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const url = `${site}/reset-password?token=${raw}`;
  const text = `Reset your Floral Art password:\n${url}\n\nThis link expires in ${RESET_MINUTES} minutes and can be used once.\nIf you didn't ask for this, you can ignore this email — your password won't change.`;
  const html = `<!doctype html><html><body style="margin:0;background:#fcfbf7;font-family:Arial,Helvetica,sans-serif;color:#2b2e22">
<table role="presentation" width="100%" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:480px;background:#fff;border:1px solid #e4e6da;border-radius:12px">
<tr><td style="padding:30px 30px 6px;text-align:center"><div style="font-family:Georgia,serif;font-size:28px;color:#6b7548">Floral Art</div><div style="font-size:11px;letter-spacing:4px;color:#6f7263">FLOWERS &amp; DECOR</div></td></tr>
<tr><td style="padding:16px 30px;text-align:center">
<p style="font-size:16px;margin:0 0 22px">We received a request to reset your password.</p>
<a href="${url}" style="display:inline-block;background:#6b7548;color:#fff;text-decoration:none;padding:14px 30px;border-radius:999px;font-weight:bold">Choose a new password</a>
<p style="font-size:13px;color:#6f7263;margin:22px 0 0">This link expires in ${RESET_MINUTES} minutes and can be used once.<br>If you didn't ask for this, ignore this email — your password won't change.</p>
</td></tr></table></td></tr></table></body></html>`;
  await sendMail({ to: email, subject: "Reset your Floral Art password", text, html });
}

/** Sets a new password from a reset link. Returns the account email so the page can sign them in. */
export async function resetPassword(rawToken: string, newPassword: string): Promise<string> {
  const token = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(rawToken) }, include: { user: true } });
  if (!token || token.usedAt || token.expires < new Date()) {
    throw new AppError("This reset link has expired or was already used. Please request a new one.", 400, "RESET_INVALID");
  }
  if (isStaff(token.user.role)) throw new AppError("Staff passwords are reset by an admin.", 403, "STAFF");
  await db.$transaction([
    db.user.update({
      where: { id: token.userId },
      // Clicking the emailed link proves they own the address.
      data: { passwordHash: await hashPassword(newPassword), emailVerified: token.user.emailVerified ?? new Date() },
    }),
    db.passwordResetToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
  ]);
  return token.user.email!;
}

export async function isResetTokenValid(rawToken: string): Promise<boolean> {
  const t = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(rawToken) } });
  return !!t && !t.usedAt && t.expires > new Date();
}
