/**
 * Checks the SMTP settings in .env by logging in to the mail server. Sends NO email.
 * Run: npx tsx --conditions=react-server scripts/verify-smtp.ts
 */
import { smtpConfigured, verifySmtp } from "@/lib/mail";

async function main() {
  if (!smtpConfigured) throw new Error("SMTP_HOST / SMTP_USER / SMTP_PASS are not all set in .env");
  console.log(`Connecting to ${process.env.SMTP_HOST}:${process.env.SMTP_PORT} as ${process.env.SMTP_USER} …`);
  await verifySmtp();
  console.log("SMTP login OK — the server accepted the credentials.");
}

main().catch((e) => {
  console.error("SMTP check failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
