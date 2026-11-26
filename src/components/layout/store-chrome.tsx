"use client";

import { usePathname } from "next/navigation";

/** Shows the storefront header/footer everywhere except the back-office areas, which have their own layout. */
export function StoreChrome({ header, footer, children }: { header: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  const pathname = usePathname();
  // Covers /admin, /admin-login and /delivery.
  const backOffice = pathname.startsWith("/admin") || pathname.startsWith("/delivery");
  if (backOffice) return <>{children}</>;
  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
