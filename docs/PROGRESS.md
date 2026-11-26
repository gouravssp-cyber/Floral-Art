# Floral Art — Progress Tracker

Legend: ⬜ todo · 🔄 in progress · ✅ done · ⛔ blocked

## Current status
**Phase:** Phase 2 — backend core done (DB, auth, pricing, orders, Razorpay API, webhook, cron). Tested end to end in Razorpay test mode.
**Next up:** Real prices for client products + legal review of policy pages → admin: delivery zones/slots editor, refunds, delivery staff page → SEO panel → Hostinger deploy.

## Phase 0 — Planning
- ✅ Tech stack decided (Next.js + MySQL/Prisma + Auth.js + Razorpay on Hostinger)
- ✅ Architecture doc (`docs/ARCHITECTURE.md`)
- ✅ Draft database schema (`prisma/schema.prisma`)
- ✅ Design guide from reference sites (`docs/DESIGN.md`)
- ✅ Project rules (`CLAUDE.md`), skills, MCP config
- ✅ Logo received (`assets/brand/logo.jpg`); palette derived from it
- ✅ Layout direction: fnp.com-style (`docs/DESIGN.md`)
- ✅ SEO panel + SEO role designed (schema + `ARCHITECTURE.md` §7a)
- ⬜ Vector logo (SVG) + favicon
- ⬜ ThemeForest templates (optional)
- ⬜ Confirm GST rates per product type with CA
- ⬜ Decide same-day cut-off (default 14:00, configurable)

## Phase 1 — Setup
- ✅ Scaffold Next.js 15.5 + TypeScript + Tailwind v4 + ESLint
- 🔄 Git repo initialised (no commits yet) — ⬜ push to GitHub
- ✅ Local MySQL (XAMPP MariaDB 10.4, database `floral_art`), migration `init`, seed: 17 products, 3 zones (Delhi 110*, Gurugram 122*, Noida), 4 slots, demo stock 200
- ✅ Brand tokens in Tailwind theme, fonts, header/footer, homepage skeleton
- ✅ Core libs: db, money/GST split, Razorpay signatures, order status transitions
- ⬜ Port template layouts (optional)
- ✅ Install shadcn/ui (base-nova / Base UI), brand colours mapped to shadcn tokens, 24 base components
- ✅ Shared components: ProductCard, CategoryIcon, ProductCarousel, PincodeDialog, DeliveryDatePicker, PriceTag, OrderStatusBadge (preview at `/ui-kit`)
- ⬜ Admin DataTable (TanStack Table) — build with admin orders page
- ✅ Demo catalogue: 26 products (17 from price list + 9 sample bouquets/combos) with free Unsplash photos in `public/images/demo/`
- 🔄 Floral Art's own photos: 16 client photos in `public/images/products/` → 12 products (6 bouquets, 6 arrangements) + 4 decor gallery images; stems/bamboo still stock photos — ⬜ real prices for the 12 client products (placeholders), ⬜ 3 client videos not used yet
- ⬜ Remove `/ui-kit`, `src/lib/demo-products.ts` and `public/images/demo/` once real data is wired

## Phase 2 — MVP
- 🔄 Auth: Auth.js + Prisma adapter, JWT sessions with role, middleware guards (/account, /admin, /admin/seo, /delivery), `requireUser`/`requireRole` ✅ — ✅ email sign-in link via Hostinger SMTP (`lib/mail.ts`, branded email; dev prints link to log), ✅ `/login`, `/login/check-email`, `/account` (orders + sign out) — ✅ full sign-in tested locally — ✅ SMTP creds in `.env` (Hostinger, 587 STARTTLS; login verified with `scripts/verify-smtp.ts`) — ✅ real sign-in email sent via SMTP to the mailbox (arrived in inbox — confirmed by user 2026-11-25), ⬜ switch to a Floral Art domain mailbox before launch
- ✅ Catalogue pages: `/shop/[slug]` (categories + collections in `lib/collections.ts`: same-day, bouquets, arrangements, roses, lilies, orchids, hydrangeas, premium, new, bestsellers, flowers, lucky-bamboo), `/occasions` + `/occasions/[key]`, `/search`; price/same-day filters + sort; filtered URLs noindex; Breadcrumb + ItemList JSON-LD
- ✅ Content pages: `/wholesale` (benefits, live stem price list, how to buy), `/contact` (both shops, phone, WhatsApp, email, maps, Florist JSON-LD), `/about`, `/delivery-information` (live zones/slots/cut-off), `/refund-policy`, `/terms`, `/privacy` — ⬜ policy texts are DRAFTS, need legal review
- ✅ Homepage reads DB; added trust strip, Our Story, FAQ (+FAQPage JSON-LD), WhatsApp CTA band; header nav to real pages + phone + live cut-off; full footer (contact, shop, occasions, help, areas, legal); floating WhatsApp button
- ✅ Contact details in Setting table (admin-editable: mobile, WhatsApp, landline, email, main + branch address) — not in git
- ✅ `sitemap.xml` (static, collections, occasions, products) and `robots.txt`
- ✅ Product page `/product/[slug]`: gallery, price, qty, add to cart / buy now, pincode check, description/care/delivery, related, metadata + Product/Breadcrumb JSON-LD
- ✅ Cart (localStorage, header badge) + `/cart` page
- ✅ Checkout `/checkout`: address (state auto from pincode), date + live slots, gift message, coupon, live server quote (`/api/checkout/quote`) with GST breakup
- ✅ Razorpay Checkout.js in UI (test mode window opens, branded) → verify → `/order/[orderNo]` confirmation (owner/staff only)
- ⬜ Complete one real Razorpay test payment by hand (pane blocks the bank pop-up for automated clicks)
- ✅ Razorpay webhook (signature, event dedupe, retry-safe) + idempotent `markOrderPaid` (stock commit, GST invoice no.) — ⬜ webhook secret + public URL to register
- ✅ Order confirmation page + customer emails (`lib/notifications.ts`: confirmed, out for delivery, delivered, cancelled, refund started/completed; sent once, after commit, never blocks) — ⬜ invoice PDF
- ✅ Admin: layout (own header, sidebar), dashboard KPIs (orders/revenue today, deliveries due, new orders, low stock, recent orders)
- ✅ Admin: orders list (status tabs, search, paging) + detail (items, GST, address, slot, payment, history) + status buttons + internal notes
- ✅ Admin: products list (category/visibility filters, search) + create/edit (name, URL, category, description, tags, sizes/prices/MRP/stock, GST/HSN, visible, photo upload/remove) — ⬜ photo upload not tested in browser (pane can't attach files)
- ✅ Admin: settings (same-day cut-off, booking window, expiry, business name/GSTIN/state code/invoice prefix/phone/address) — ✅ delivery zones/slots/closed-dates editor (`/admin/delivery`), ✅ refunds via Razorpay on cancelled paid orders (ADMIN; webhook completes REFUND_PENDING → REFUNDED), ✅ team page (`/admin/team`: add staff/riders with password, change role, reset password, remove access) — ⬜ categories editor, ⬜ real refund tested with a real test-mode payment
- ✅ Admin access: `scripts/make-admin.ts <email> [ADMIN|STAFF|SEO|DELIVERY]`; test mailbox is ADMIN
- ✅ Shopper / staff separation (`lib/roles.ts`): staff (ADMIN, STAFF, SEO, DELIVERY) sign in only at `/admin-login` (password; Credentials provider rejects non-staff); customers sign in at `/login` (email link). Middleware + pages + APIs: customers can't open /admin or /delivery (→ home); staff can't use /cart, /checkout, /account (→ admin with notice); `requireCustomer` on create-order/verify and a staff check in `createOrder`; shop header shows "Admin panel" instead of Account/Cart for staff; product page replaces buy buttons with a notice. All tested in browser + API (403 STAFF_CANNOT_ORDER).
- ✅ Password sign-in (Auth.js Credentials + bcrypt, `User.passwordHash`, migration `user-password`), now staff-only via `/admin-login`; `scripts/set-password.ts <email> <password> [role]`. gourav.ssp@gmail.com = ADMIN with password (temporary test password — ⬜ change before go-live). ⬜ Add login rate-limiting before launch.
- ✅ Delivery staff: assign rider on order detail; `/delivery` rider page (today/tomorrow, call, map, gift message, Start delivery → Mark delivered with "received by"); riders see only their assigned orders
- ✅ Cron: `/api/cron/expire-orders` (Bearer CRON_SECRET) — ⬜ schedule on Hostinger
- ⬜ SEO foundation: generateMetadata, sitemap, robots, JSON-LD
- ⬜ SEO panel: route/category/product SEO, FAQs, redirects
- ⬜ SEO panel: CMS landing pages, blog, banners, technical settings

## Phase 3 — Launch
- 🔄 Hostinger Node.js app deployed (build fixed with `experimental.cpus: 1`) + MySQL `u918352983_floral_art` imported from local — all pages 500 because Windows-imported table names are lowercase; fix = run `docs/hostinger-fix-table-names.sql` in phpMyAdmin. ⬜ Remove test accounts (someone@example.com, admin@gmail.com) and set strong admin passwords on the live DB. ⬜ Future schema changes: run `npm run db:deploy` against Hostinger (don't re-import from XAMPP).
- ⬜ Domain, SSL, business email
- ⬜ Razorpay live keys + webhook URL
- ⬜ E2E test of full order flow (test mode)
- ⬜ Go live

## Phase 4 — Growth
- ⬜ Wholesale approval + price tiers UI
- ⬜ SMS/WhatsApp notifications
- ⬜ Coupons, reports
- ⬜ Subscriptions

## Log
- 2026-11-24 — Planning: stack, architecture, schema, design guide, rules, skills and MCP config created.
- 2026-11-24 — Logo added; palette from logo; fnp-style layout spec; SEO role + panel (SeoMeta, RouteSeo, Page, BlogPost, Redirect, Banner) added to schema. Schema not yet validated with `prisma validate`.
- 2026-11-24 — Scaffolded Next.js app; deps (Prisma 6, Auth.js v5 beta, Razorpay, Zod, Nodemailer); brand theme + header/footer/home skeleton; lib helpers; seed from price list; `.env.example`. typecheck, lint, build and `prisma validate` pass. Not yet visually checked in browser; no database yet. `readme.md` (bank/GST details) is git-ignored.
- 2026-11-24 — Dev server switched off Turbopack (Google Fonts bug). shadcn/ui installed + themed; Floral Art components built; homepage uses carousel + product cards with demo data; pincode dialog (temporary rule: 110xxx/122xxx) and date/slot picker checked in browser at phone and desktop width. typecheck + lint pass; production build not re-run after shadcn.
- 2026-11-24 — Demo images: 35 free Unsplash photos (Unsplash License). Homepage now has photo hero, occasion tiles, bestsellers, same-day grid, stems carousel, decor/wholesale bands, bamboo carousel. Checked at desktop and phone width; no broken images. FNP images (user's zip) intentionally NOT used — copyrighted.
- 2026-11-24 — Hero is now `HeroCarousel`: 3 slides, 60vh (min 380px, max 720px), centred content, auto-play 5s (pauses on hover/focus, off for reduced motion), arrows + dots. Checked desktop + phone.
- 2026-11-25 — Backend core: DB on local XAMPP MariaDB (`floral_art`), migration + seed. Added validators, settings, IST time helpers, delivery (zones/slots/cut-off/capacity/blackout), pricing (wholesale tiers, coupons, inclusive GST, CGST/SGST vs IGST), orders (create + reserve stock atomically, transitionOrder, idempotent markOrderPaid with row lock + invoice no., expire stale), Auth.js (trustHost for Hostinger), middleware (Node runtime), API routes (create-order, verify, webhook, cron, delivery check). `scripts/test-order-flow.ts` passes 12/12 against Razorpay test mode and cleans up. typecheck, lint, build pass; API smoke test: correct 200/401/422/400/307 responses. Open: no sign-in provider configured yet; delivery fee GST treatment to confirm with CA; confirmation email TODO.
- 2026-11-25 — Email sign-in (Hostinger SMTP): Nodemailer provider with branded email, login + check-email + account pages, safe callback redirects. typecheck + lint pass; /account → /login redirect and login page checked in browser. Sign-in submit failed only because local MySQL (XAMPP) was not running — error shown to user correctly. Re-test once MySQL is started.
- 2026-11-25 — Sign-in tested end to end (MySQL restarted): /account → /login → link (from dev log) → /account shows user; sign out → /account redirects to login; reusing the link → "expired or already used" message. Test user removed. Note: XAMPP MySQL must be running for the app; it runs crash recovery (~20s) on start.
- 2026-11-25 — Storefront purchase flow: seed now has bouquets/arrangements/combos + product images (26 products). Built cart provider + badge, product page, cart page, checkout (address, date/slot, gift message, coupon, live quote), quote API, order confirmation page; `/checkout` and `/order/*` require login. Browser test: product → pincode (Gurugram ₹99) → add to cart → cart → login redirect → sign-in → checkout filled → Pay opened Razorpay TEST window. Netbanking step needs a pop-up the pane blocks, so final step simulated with a correctly signed payment response: forged signature → 400, valid → PAID, invoice FA/2026-27/0001, stock 200→199; confirmation page correct. Checked phone width (no sideways scroll). Test data removed. typecheck, lint, build pass. Fixed "/ standard" unit label.
- 2026-11-25 — Admin panel + client photos. Schema: Product.tags, ProductVariant.mrp (migration `product-tags-mrp`). Seed: 12 client products (placeholder prices), stock-photo samples hidden, tags on all products. Homepage now reads DB (bestsellers/same-day/arrangements/stems/bamboo), hero + category icons + decor band use client photos; new `/decor-events` page with client decor gallery. Admin: dashboard, orders, order detail with status/notes, products list/editor with uploads (stored in `uploads/`, served by `/media/*`; set UPLOAD_DIR on Hostinger), settings. Shop header/footer hidden on /admin via StoreChrome. Browser-tested as ADMIN: dashboard, products list, edit price (saved, showed on store, reverted), orders list, order detail, Confirm order → status + history updated, settings page, homepage. Demo order FA-20261125-DF5B58 (paid, now CONFIRMED) left in DB for testing. typecheck, lint, build pass. Note: an old dev server (started 12:07, PIDs 7348/8468) shares `.next` and caused a one-off 404/500 in dev — stop it.
- 2026-11-25 — Home page 500: caused by a verification `next build` overwriting `.next` under the user's running dev server. Fixed: user restarted dev with a clean `.next`; verification builds now use `NEXT_DIST_DIR=.next-build` (next.config `distDir`). Checked /, a product page, /decor-events, /login → 200.
- 2026-11-25 — Filled site gaps: listing/collection/occasion/search pages, wholesale/contact/about/delivery/policy pages, sitemap/robots, richer homepage, new header/footer, WhatsApp button, contact settings. All 34 public URLs checked (200; old /shop/combos and /shop/occasions 308-redirect; unknown → 404); listings show correct product counts; desktop + phone (no horizontal scroll); fixed invisible Call button on dark hero and wrapping sort row on phones. ESLint now ignores `.next-build`. typecheck, lint, build pass.
- 2026-11-26 — Fulfilment: customer order emails, Razorpay refunds, delivery settings editor, team management, rider assignment + `/delivery` rider page, admin nav (Rider view, Delivery, Team). `MAIL_DISABLED=1` prints emails in local tests. `scripts/test-fulfilment.ts` passes 4/4 (3 emails exactly; refund guarded). All new pages load for ADMIN (HTTP with real session); DELIVERY role sees only own orders and is redirected from /admin and /checkout. Not clicked in browser (pane hidden): team add/edit forms, delivery forms, assign, refund button. typecheck, lint, build pass.
- 2026-11-26 — Card redesign (from user's reference boards): `ProductCard` with 5 brand-token tones (ivory, blush, sage, olive, ink) rotated via `TONE_CYCLE`, optional arch-top image, badges (Sale/Bestseller/Premium/New Arrival), wishlist, serif name, honest tagline (category · same-day/hand-made — NO invented ratings/reviews), price + MRP strike + % off, one-tap Add to cart (hidden for staff). New `ProductFeatureCard` (wide editorial, container-query layout) for homepage "Signature collection". `lib/catalog.ts` unified `toCard` (adds variantId, tagline, blurb). Fonts now self-hosted via @fontsource (Google download had failed → all headings were Inter). Checked desktop + phone.
- 2026-11-26 — Customer accounts & commerce features. Login: removed staff link; customer password sign-in + sign-up + "email link instead" (`customer-password` provider rejects staff; `password` provider = staff only); forgot/reset password (`lib/passwords.ts`, hashed one-time 60-min tokens, no email enumeration). Cash on delivery (`Order.paymentMethod`, `codCollectedAt`; COD orders skip Razorpay, start PAID = "Placed · COD", stock + invoice immediately; limit + on/off in Settings; wholesale online-only; rider page shows "Collect ₹X cash"). WhatsApp order button on product page. Public `/track-order` (order no. + recipient mobile). Wishlist (localStorage, header count, `/wishlist`, working hearts). `/account/orders`, `/faq` (shared `lib/faqs.ts`), redirects `/shipping-policy` `/return-policy` `/my-orders`; refund page renamed "Return & refund policy". `/custom-order` form (DB + email to shop, honeypot, rate limit) + `/admin/enquiries`. `/offers` (public coupons) + `/admin/coupons` editor. Verified-buyer reviews (DELIVERED orders only, admin approval, `/reviews`, product page section, AggregateRating only from real reviews) + `/admin/reviews`. Migrations: password-reset, cash-on-delivery, reviews-enquiries-offers. `scripts/test-new-features.ts` 12/12 pass. All pages 200 on a fresh build (port 3200) incl. admin pages with a real session. NOTE: the user's dev server (started 11:48) predates the migrations — must be restarted. Not clicked in a browser: sign-up/login/reset forms, COD checkout, custom-order form, coupon/review moderation forms.
- 2026-11-26 — Hostinger go-live + speed/AI pass. Ran the table-case rename in phpMyAdmin (via connector sign-on link) → live `/`, `/shop/bouquets`, `/about`, `/login` now 200. Lighthouse on live temp domain (before): mobile perf 79 / a11y 92 / BP 100 / SEO 100; desktop perf 85 / a11y 92. Fixes: AVIF + 30-day image cache (`next.config` images), hero first slide `fetchPriority=high`, tighter card `sizes`, contrast (muted-foreground #6f7263→#626556, no faded text on olive cards, gold "New" badge ink text, % off chip solid), "Add to cart: name" aria-labels, 24px slider-dot tap targets → local a11y 100. AI visibility: new `/llms.txt` (DB-driven), Florist + WebSite/SearchAction JSON-LD on home, shared `lib/site.ts` SITE_URL strips trailing slash (sitemap had `//occasions`). Found: Hostinger temp domain serves its own robots.txt blocking Googlebot and returns 403 to Googlebot / 429 to GPTBot — clears once a real domain is connected; re-test then. NOT yet pushed/deployed. Pending: own domain (user to choose), AUTH_URL + UPLOAD_DIR env, DATABASE_URL host → 127.0.0.1, remove test admin accounts, re-run Lighthouse on live after deploy.
