"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgePercent, Bike, Inbox, LayoutDashboard, MessageSquareHeart, Package, Search, Settings, ShoppingBag, Truck, Users } from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";

const ITEMS: Item[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareHeart },
  { href: "/admin/seo", label: "SEO", icon: Search, adminOnly: true, seo: true },
  { href: "/admin/coupons", label: "Coupons", icon: BadgePercent, adminOnly: true },
  { href: "/delivery", label: "Rider view", icon: Bike },
  { href: "/admin/delivery", label: "Delivery", icon: Truck, adminOnly: true },
  { href: "/admin/team", label: "Team", icon: Users, adminOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
];

type Item = { href: string; label: string; icon: typeof Search; exact?: boolean; adminOnly?: boolean; seo?: boolean };

export function AdminNav({ role }: { role: Role }) {
  const isAdmin = role === "ADMIN";
  // SEO staff only see the SEO panel; STAFF see everything except admin-only items.
  const visible = (i: Item) => (role === "SEO" ? !!i.seo : isAdmin || !i.adminOnly);
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto no-scrollbar md:flex-col">
      {ITEMS.filter(visible).map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm",
              active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
