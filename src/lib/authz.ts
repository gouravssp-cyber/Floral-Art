import "server-only";
import type { Role } from "@prisma/client";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { isStaff } from "@/lib/roles";

/** Use inside every server action / API route that needs a signed-in user. */
export async function requireUser(): Promise<Session["user"]> {
  const session = await auth();
  if (!session?.user?.id) throw new AppError("Please sign in to continue.", 401, "UNAUTHENTICATED");
  return session.user;
}

/** Use for shopping actions (checkout, payment). Staff/admin accounts are not allowed to order. */
export async function requireCustomer(): Promise<Session["user"]> {
  const user = await requireUser();
  if (isStaff(user.role)) {
    throw new AppError("Staff and admin accounts can't place orders. Sign in with a customer account to shop.", 403, "STAFF_CANNOT_ORDER");
  }
  return user;
}

/** Use inside every admin / SEO / delivery action — never rely on middleware alone. */
export async function requireRole(...roles: Role[]): Promise<Session["user"]> {
  const user = await requireUser();
  if (user.role !== "ADMIN" && !roles.includes(user.role)) {
    throw new AppError("You don't have permission to do that.", 403, "FORBIDDEN");
  }
  return user;
}

/** Roles allowed into each back-office area (ADMIN always allowed). */
export const AREA_ROLES = {
  admin: ["STAFF"],
  seo: ["SEO"],
  delivery: ["DELIVERY", "STAFF"],
} as const satisfies Record<string, Role[]>;
