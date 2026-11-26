import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Nodemailer from "next-auth/providers/nodemailer";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { sendMail, signInEmail } from "@/lib/mail";
import { isStaff } from "@/lib/roles";
import { SITE_URL } from "@/lib/site";

// Behind Hostinger's proxy the app only sees its internal address (0.0.0.0:3000), so Auth.js
// built sign-in email links pointing there. Without an explicit AUTH_URL, use the public site URL.
if (!process.env.AUTH_URL && !SITE_URL.includes("localhost")) {
  process.env.AUTH_URL = SITE_URL;
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
});
/** bcrypt hash of a random string, used to equalise timing for unknown emails. */
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO5h3qN0n5Kx1m4yQb0K6wWz8n2vXzP0a";

const providers: Provider[] = [
  // Passwordless email sign-in link, sent from the Hostinger mailbox (see lib/mail.ts).
  Nodemailer({
    id: "email",
    name: "Email",
    server: {}, // unused — delivery handled by sendVerificationRequest
    from: process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@localhost",
    maxAge: 24 * 60 * 60,
    async sendVerificationRequest({ identifier, url }) {
      await sendMail({ to: identifier, ...signInEmail(url) });
    },
  }),
];

// Email + password — back-office accounts only (set via scripts/set-password.ts). Used by /admin-login.
providers.push(
  Credentials({
    id: "password",
    name: "Password",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    async authorize(raw) {
      const parsed = credentialsSchema.safeParse(raw);
      if (!parsed.success) return null;
      const user = await db.user.findUnique({ where: { email: parsed.data.email } });
      // Always run a bcrypt compare so response time doesn't reveal whether the email exists.
      const ok = await compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
      // Shopper accounts can never use the staff password login.
      if (!user?.passwordHash || !ok || !isStaff(user.role)) return null;
      return { id: user.id, email: user.email, name: user.name, image: user.image };
    },
  }),
);

// Email + password for shoppers (set at sign-up or via "forgot password"). Used by /login.
// Staff accounts are rejected here — they must use /admin-login.
providers.push(
  Credentials({
    id: "customer-password",
    name: "Customer password",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    async authorize(raw) {
      const parsed = credentialsSchema.safeParse(raw);
      if (!parsed.success) return null;
      const user = await db.user.findUnique({ where: { email: parsed.data.email } });
      const ok = await compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
      if (!user?.passwordHash || !ok || isStaff(user.role)) return null;
      return { id: user.id, email: user.email, name: user.name, image: user.image };
    },
  }),
);

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(Google);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  // Self-hosted on Hostinger behind its proxy (not Vercel), so trust the forwarded Host header.
  // Set AUTH_URL in production to pin the public URL.
  trustHost: true,
  session: { strategy: "jwt" },
  providers,
  pages: { signIn: "/login", verifyRequest: "/login/check-email", error: "/login" },
  callbacks: {
    async jwt({ token, user, trigger }) {
      // Load role on sign-in, and refresh it when the session is updated (e.g. after wholesale approval).
      if (user?.id || trigger === "update") {
        const id = (user?.id ?? token.sub)!;
        const dbUser = await db.user.findUnique({ where: { id }, select: { role: true, wholesaleStatus: true } });
        token.role = dbUser?.role ?? "CUSTOMER";
        token.wholesaleApproved = dbUser?.wholesaleStatus === "APPROVED";
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = (token.role as Role | undefined) ?? "CUSTOMER";
      session.user.wholesaleApproved = Boolean(token.wholesaleApproved);
      return session;
    },
  },
});
