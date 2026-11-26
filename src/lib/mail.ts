import "server-only";
import nodemailer from "nodemailer";

/**
 * Hostinger SMTP: smtp.hostinger.com — port 465 (SSL) or 587 (STARTTLS).
 * Credentials = the mailbox email + its password.
 */
/** MAIL_DISABLED=1 (local tests only) prints emails instead of sending, even when SMTP is configured. */
const mailDisabled = process.env.MAIL_DISABLED === "1" && process.env.NODE_ENV !== "production";
export const smtpConfigured = !mailDisabled && Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = implicit TLS
      requireTLS: port !== 465, // 587 = STARTTLS; refuse to send credentials in plain text
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

/** Checks the SMTP login without sending anything. */
export async function verifySmtp(): Promise<void> {
  await getTransporter().verify();
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string }) {
  if (!smtpConfigured) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP is not configured");
    // Local development without SMTP: print instead of sending.
    console.log(`\n[mail:dev] To: ${opts.to}\n[mail:dev] Subject: ${opts.subject}\n${opts.text}\n`);
    return;
  }
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    ...opts,
  });
}

const BRAND = { olive: "#6b7548", ink: "#2b2e22", muted: "#6f7263", bg: "#fcfbf7", line: "#e4e6da" };

export function signInEmail(url: string) {
  const subject = "Your Floral Art sign-in link";
  const text = `Sign in to Floral Art:\n${url}\n\nThis link expires in 24 hours and can be used once.\nIf you didn't request it, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:${BRAND.bg};font-family:Arial,Helvetica,sans-serif;color:${BRAND.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid ${BRAND.line};border-radius:12px">
<tr><td style="padding:32px 32px 8px;text-align:center">
<div style="font-family:Georgia,serif;font-size:30px;color:${BRAND.olive}">Floral Art</div>
<div style="font-size:11px;letter-spacing:4px;color:${BRAND.muted};margin-top:4px">FLOWERS &amp; DECOR</div>
</td></tr>
<tr><td style="padding:16px 32px;text-align:center">
<p style="font-size:16px;margin:0 0 24px">Tap the button below to sign in to your account.</p>
<a href="${url}" style="display:inline-block;background:${BRAND.olive};color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:999px;font-size:15px;font-weight:bold">Sign in to Floral Art</a>
<p style="font-size:13px;color:${BRAND.muted};margin:24px 0 0">This link expires in 24 hours and can be used once.<br>If you didn't request it, you can safely ignore this email.</p>
</td></tr>
<tr><td style="padding:16px 32px 28px;text-align:center;font-size:12px;color:${BRAND.muted};border-top:1px solid ${BRAND.line}">Fresh flowers across Delhi NCR</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}
