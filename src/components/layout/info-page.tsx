import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Simple, readable layout for content pages (about, policies, delivery info). */
export function InfoPage({ eyebrow, title, intro, updated, children }: { eyebrow?: string; title: string; intro?: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-14">
      <nav aria-label="Breadcrumb" className="py-4 text-xs text-muted-foreground">
        <ol className="flex items-center gap-1">
          <li><Link href="/" className="hover:text-primary">Home</Link></li>
          <li aria-hidden><ChevronRight className="size-3" /></li>
          <li aria-current="page" className="text-foreground">{title}</li>
        </ol>
      </nav>
      {eyebrow && <p className="text-xs tracking-[0.3em] text-muted-foreground">{eyebrow}</p>}
      <h1 className="mt-1 text-4xl text-primary md:text-5xl">{title}</h1>
      {intro && <p className="mt-4 text-lg text-muted-foreground">{intro}</p>}
      {updated && <p className="mt-2 text-xs text-muted-foreground">Last updated: {updated}</p>}
      <div className="prose-fa mt-8 space-y-6 text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}

export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-sans text-xl font-semibold text-foreground">{title}</h2>
      <div className="space-y-2 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </section>
  );
}
