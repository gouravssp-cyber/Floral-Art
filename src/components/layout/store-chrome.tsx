"use client";

import { usePathname } from "next/navigation";

/** Shows the storefront header/footer everywhere except the back-office areas, which have their own layout. */
export function StoreChrome({
  header,
  footer,
  festive,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  /** Seasonal decoration (storefront only). */
  festive?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Covers /admin, /admin-login and /delivery.
  const backOffice = pathname.startsWith("/admin") || pathname.startsWith("/delivery");
  if (backOffice) return <>{children}</>;
  return (
    <>
      {festive}
      {/* Header/footer (incl. the floating WhatsApp button) never print — keeps invoices clean. */}
      <div className="contents print:hidden">{header}</div>
      <main className="flex-1">{children}</main>
      <div className="contents print:hidden">{footer}</div>
    </>
  );
}
