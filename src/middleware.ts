import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { isStaff, staffHome } from "@/lib/roles";

/**
 * First line of defence. Every page, server action and API route ALSO checks roles
 * (lib/authz.ts) — middleware alone is never trusted. Runs on the Node.js runtime (Hostinger; no Edge).
 *
 * Shoppers and staff are kept completely apart:
 *  - back-office areas need a staff role and send signed-out visitors to /admin-login;
 *  - shopping areas (account, checkout) are for customers only — staff are sent to their panel.
 */
const STAFF_AREAS: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin/seo", roles: ["ADMIN", "SEO"] },
  { prefix: "/admin", roles: ["ADMIN", "STAFF"] },
  { prefix: "/delivery", roles: ["ADMIN", "STAFF", "DELIVERY"] },
];
const CUSTOMER_AREAS = ["/account", "/checkout", "/cart"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;
  const staffArea = STAFF_AREAS.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));

  if (staffArea) {
    if (!user) {
      const url = new URL("/admin-login", req.nextUrl.origin);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
    if (!staffArea.roles.includes(user.role)) {
      // Customers never see the back office; other staff go to their own area.
      return NextResponse.redirect(new URL(isStaff(user.role) ? staffHome(user.role) : "/", req.nextUrl.origin));
    }
    return NextResponse.next();
  }

  const customerArea = CUSTOMER_AREAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (customerArea && user && isStaff(user.role)) {
    const url = new URL(staffHome(user.role), req.nextUrl.origin);
    url.searchParams.set("notice", "staff-no-shopping");
    return NextResponse.redirect(url);
  }

  const needsCustomerLogin = pathname.startsWith("/account") || pathname.startsWith("/checkout") || pathname.startsWith("/order/");
  if (needsCustomerLogin && !user) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  // Signed-in staff opening the customer login go straight to their panel.
  if (pathname === "/login" && user && isStaff(user.role)) {
    return NextResponse.redirect(new URL(staffHome(user.role), req.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  runtime: "nodejs",
  matcher: ["/account/:path*", "/checkout/:path*", "/cart/:path*", "/order/:path*", "/admin/:path*", "/delivery/:path*", "/login"],
};
