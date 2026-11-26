# Floral Art — Project Rules for Claude

Single-vendor fresh-flower retail + wholesale e-commerce site.

## Read first, every session
1. `docs/PROGRESS.md` — current status, what's next. **Update it at the end of every work session.**
2. `docs/ARCHITECTURE.md` — stack, flows, order statuses, GST, delivery.
3. `docs/DESIGN.md` — design tokens and UI patterns.
4. `prisma/schema.prisma` — data model.

## Stack (fixed — don't change without asking)
Next.js 15 App Router + TypeScript · Tailwind · Prisma + **MySQL** · Auth.js · **Razorpay** · Hosted on **Hostinger** (Node.js app).
**UI kit:** shadcn/ui (components copied into `src/components/ui`, themed with our tokens) + lucide-react icons, Embla (carousels), sonner (toasts), react-hook-form + Zod (forms), TanStack Table (admin tables), Recharts (admin charts), react-day-picker (delivery date), Tiptap (SEO rich text). Add a new library only if shadcn has no equivalent.
No Vercel-only features (Edge runtime, Vercel Cron/Blob/KV). No Postgres-only Prisma features.

## Coding rules
- TypeScript strict; no `any` unless justified in a comment.
- Server Components by default; `"use client"` only for interactivity.
- Mutations via Server Actions or `app/api/*` routes; validate every input with **Zod** (`src/lib/validators`).
- **Money = integer paise everywhere.** Format only at display time (`formatINR`).
- **Prices/totals/GST computed only on the server** (`src/lib/pricing.ts`). Never trust client amounts.
- Order status changes only through `src/lib/orders.ts` (`transitionOrder`) which writes `OrderStatusHistory`.
- Payments: verify Razorpay signatures; webhook is source of truth; `markOrderPaid` must be idempotent.
- Role checks inside every admin/delivery server action, not only in middleware.
- Never commit secrets; use `.env` (git-ignored) and keep `.env.example` updated.
- Do not put GSTIN, PAN or other business identity documents in code or seed files committed to git — load from `Setting` table / env.
- Small, focused components; shared UI in `src/components/ui`.
- Use design tokens from `docs/DESIGN.md` (Tailwind theme), not hard-coded colours.
- Mobile-first, accessible (alt text, labels, focus states, 4.5:1 contrast).
- **SEO:** every public route has `generateMetadata` reading `SeoMeta`/`RouteSeo` with fallbacks, JSON-LD where relevant, and is server-rendered. Any new public page must be added to `app/sitemap.ts`. SEO-role actions may only touch SEO/content tables — never prices, stock or orders.
- **Brand:** logo `assets/brand/logo.jpg`; olive/sage tokens in `docs/DESIGN.md`. Layout follows fnp.com-style patterns but never copy FNP's (or any reference site's) logos, images, icons, copy or colours.

## Workflow (vibe-coding loop)
1. Pick the next unchecked task in `docs/PROGRESS.md`; mark it 🔄.
2. Plan briefly → implement in small steps.
3. Verify: `npm run lint`, `npm run typecheck`, and a build with `$env:NEXT_DIST_DIR=".next-build"; npx next build` (never plain `next build` while a dev server may be running — it overwrites `.next` and breaks the dev server); open the page in the browser preview and check desktop + mobile width.
4. Mark task ✅ in `docs/PROGRESS.md`, add a log line (date, what changed, anything left).
5. Commit with a clear message (only when the user asks).

## Templates
ThemeForest templates for storefront and admin are being chosen. When added, put the original files in `templates/` (read-only reference) and port pieces into React components — don't copy the whole template wholesale.

## Tools
- Built-in browser / Playwright: visual checks and E2E of checkout.
- Context7 MCP: up-to-date docs for Next.js, Prisma, Auth.js, Razorpay.
- Hostinger connector: deploy, domains, DNS, email, databases.
- Project skills in `.claude/skills/`: `floral-ui`, `razorpay-flow`, `update-progress`.
