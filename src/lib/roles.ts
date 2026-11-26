import type { Role } from "@prisma/client";

/**
 * Back-office accounts. These are completely separate from shoppers:
 *  - they sign in at /admin-login (password), never shop, and can't use cart/checkout/account;
 *  - shoppers (CUSTOMER, WHOLESALE) can never open /admin or /delivery.
 */
export const STAFF_ROLES: readonly Role[] = ["ADMIN", "STAFF", "SEO", "DELIVERY"];
export const CUSTOMER_ROLES: readonly Role[] = ["CUSTOMER", "WHOLESALE"];

export function isStaff(role: Role | null | undefined): boolean {
  return !!role && STAFF_ROLES.includes(role);
}

/** Where a staff member lands after signing in. */
export function staffHome(role: Role): string {
  if (role === "DELIVERY") return "/delivery";
  if (role === "SEO") return "/admin/seo";
  return "/admin";
}
