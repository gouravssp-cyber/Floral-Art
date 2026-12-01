import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "pages", href: "/admin/seo", label: "Pages" },
  { key: "products", href: "/admin/seo?tab=products", label: "Products" },
  { key: "redirects", href: "/admin/seo/redirects", label: "Redirects" },
] as const;

export function SeoTabs({ active }: { active: (typeof TABS)[number]["key"] }) {
  return (
    <nav aria-label="SEO sections" className="flex flex-wrap gap-2">
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={active === t.key ? "page" : undefined}
          className={cn("rounded-full border px-4 py-1.5 text-sm", active === t.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
