# Floral Art — E-commerce Architecture

Single-vendor fresh-flower shop (retail + wholesale) with Razorpay payments and an admin dashboard.

## 1. Stack

| Layer | Choice |
|---|---|
| App | Next.js 15 (App Router) + TypeScript — one app for storefront, API and `/admin` |
| Hosting | Hostinger (Node.js web app, deployed from GitHub) |
| Database | MySQL on Hostinger, via Prisma ORM |
| Auth | Auth.js (NextAuth v5) — email OTP + Google; JWT sessions with `role` |
| Payments | Razorpay (Orders API + Checkout.js + webhooks) |
| UI | ThemeForest template (storefront + admin) — to be selected; Tailwind CSS preferred |
| Validation | Zod (shared between forms and API) |
| Email | Hostinger SMTP via Nodemailer (or Resend) |
| SMS/WhatsApp | MSG91 (Phase 2) |
| Images | Cloudinary (or `/public/uploads` on Hostinger for MVP) |
| Jobs | Hostinger cron → `GET /api/cron/*` protected by `CRON_SECRET` |

### Template selection checklist (ThemeForest)
- Prefer **Next.js / React + Tailwind** templates; a plain HTML template also works (we convert to React components).
- Avoid templates built on a different backend (Laravel, WordPress/WooCommerce) — we'd only reuse their HTML/CSS.
- Storefront needs: home, category/listing, product detail, cart, checkout, account/orders, login.
- Admin needs: data tables with filters, forms, order detail, charts, sidebar layout.
- Check licence: **Regular licence** is enough for one end product that customers don't pay to access the template itself; buy one per template.

## 2. Roles

| Role | Can |
|---|---|
| `CUSTOMER` | Browse, buy at retail price, view own orders |
| `WHOLESALE` | Same + wholesale prices/min qty — after admin approval (`wholesaleStatus = APPROVED`) |
| `STAFF` | Admin panel: view orders, update status. No prices, reports, users |
| `SEO` | SEO panel only (`/admin/seo/*`): meta tags, page/category/product SEO copy, FAQs, blog, CMS pages, banners, redirects, sitemap/robots. Cannot see orders, customers, payments or prices |
| `DELIVERY` | Mobile-friendly `/delivery` page: today's assigned orders, call customer, open map, mark Out for delivery / Delivered (with OTP or photo) |
| `ADMIN` | Everything |

**Shoppers and staff are fully separate** (`src/lib/roles.ts`):
- Staff roles (ADMIN, STAFF, SEO, DELIVERY) sign in at `/admin-login` with a password and can't use cart, checkout or customer account; they can't place orders (blocked in middleware, pages, APIs and `createOrder`).
- Customer roles (CUSTOMER, WHOLESALE) sign in at `/login` with an email link and can never open `/admin` or `/delivery`.
Route protection in `middleware.ts` is the first layer; every page, server action and API route checks roles again.

## 3. Folder structure

```
floral-art/
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts
├─ public/
├─ src/
│  ├─ app/
│  │  ├─ (shop)/                 # storefront layout (template)
│  │  │  ├─ page.tsx             # home
│  │  │  ├─ shop/[category]/     # listing
│  │  │  ├─ product/[slug]/      # detail
│  │  │  ├─ cart/
│  │  │  ├─ checkout/
│  │  │  ├─ order/[orderNo]/     # confirmation / tracking
│  │  │  └─ account/             # profile, orders, addresses, wholesale request
│  │  ├─ (auth)/login/
│  │  ├─ admin/                  # admin layout (template)
│  │  │  ├─ page.tsx             # dashboard KPIs
│  │  │  ├─ orders/  [id]/
│  │  │  ├─ products/ [id]/
│  │  │  ├─ categories/
│  │  │  ├─ inventory/
│  │  │  ├─ customers/           # incl. wholesale approvals
│  │  │  ├─ delivery/            # slots, pincodes, blackout dates
│  │  │  ├─ coupons/
│  │  │  ├─ payments/
│  │  │  ├─ settings/
│  │  │  └─ seo/                 # SEO panel: pages, categories, products, landing, blog, banners, redirects, technical
│  │  ├─ blog/ [slug]/          # public blog
│  │  ├─ [pageSlug]/            # CMS / landing pages
│  │  ├─ sitemap.ts  robots.ts
│  │  └─ api/
│  │     ├─ auth/[...nextauth]/
│  │     ├─ checkout/create-order/   # POST → Razorpay order
│  │     ├─ checkout/verify/         # POST ← Checkout.js handler
│  │     ├─ webhooks/razorpay/       # POST ← Razorpay (source of truth)
│  │     └─ cron/expire-orders/
│  ├─ components/  shop/ admin/ ui/
│  ├─ lib/
│  │  ├─ db.ts              # Prisma client singleton
│  │  ├─ auth.ts            # Auth.js config
│  │  ├─ razorpay.ts        # SDK client + signature helpers
│  │  ├─ pricing.ts         # retail/wholesale/tier/coupon/tax calc (server only)
│  │  ├─ orders.ts          # create order, status transitions
│  │  ├─ inventory.ts       # reserve / release / commit stock
│  │  ├─ mail.ts  templates/
│  │  └─ validators/        # zod schemas
│  └─ middleware.ts
├─ .env.example
└─ package.json
```

## 4. Order & payment flow

```
Customer                Next.js server                    Razorpay
   |  checkout (cart, slot, address)                         |
   |---------------------->| validate pincode/slot/stock     |
   |                       | price on server (never trust UI)|
   |                       | create Order PENDING_PAYMENT     |
   |                       | reserve stock (15 min)           |
   |                       |---- orders.create(amount) ----->|
   |<-- razorpay_order_id --|                                 |
   |---------- Checkout.js popup (UPI/card/netbanking) ----->|
   |<------------- payment_id + signature -------------------|
   |---- POST /api/checkout/verify ->| verify HMAC signature  |
   |                       | mark PAID (idempotent)           |
   |                       |<--- webhook payment.captured ----|
   |                       | verify X-Razorpay-Signature      |
   |                       | mark PAID if not already         |
   |                       | commit stock, send email/SMS     |
   |<-- /order/[orderNo] confirmation                         |
```

Rules:
- **Amount is computed server-side** in paise from DB prices; client sends only product IDs + qty.
- **Webhook is the source of truth**; `/verify` just gives fast UX. Both paths call the same idempotent `markOrderPaid(razorpayOrderId)`.
- Store every webhook event in `PaymentEvent` (dedupe by event id).
- Webhook events to subscribe: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`.
- Cron every 5 min: orders `PENDING_PAYMENT` older than 30 min → `EXPIRED`, release stock.
- Refunds: admin clicks Refund → `razorpay.payments.refund()` → status `REFUND_PENDING` → webhook → `REFUNDED`.

### Order status machine

```
PENDING_PAYMENT ─► PAID ─► CONFIRMED ─► PREPARING ─► OUT_FOR_DELIVERY ─► DELIVERED
      │             │          │            │
      ▼             └──────────┴────────────┴─► CANCELLED ─► REFUND_PENDING ─► REFUNDED
   EXPIRED / FAILED
```

Allowed transitions are defined once in `lib/orders.ts`; every change writes `OrderStatusHistory` (who, when, note) and triggers a customer notification.

## 5. Pricing (quantity tiers, no credit)

- `ProductVariant` has `priceRetail`, `priceWholesale`, `minQtyWholesale`.
- Wholesale price = best matching `PriceTier` (e.g. 50+ → ₹X, 200+ → ₹Y), else `priceWholesale`.
- All orders are **prepaid via Razorpay** — no credit / pay-later.
- Order total = items − coupon + delivery fee (by zone/slot) + GST. All money stored as **integer paise**.

## 5a. GST (registered business)

- Seller GSTIN, state code, legal name and address stored in `Setting`; editable in admin.
- Each product has `hsnCode` and `gstRateBp`; rates are snapshotted onto `OrderItem`.
- Same state as seller → **CGST + SGST** (split half/half); other state → **IGST**.
- B2B (wholesale): customer's GSTIN + business name captured at wholesale signup and printed on invoice (lets them claim input credit).
- Invoice number issued only when the order becomes PAID, sequential per financial year: `FA/2026-27/0001` (`InvoiceCounter`, incremented in a transaction).
- Invoice PDF (tax invoice format) emailed with order confirmation and downloadable from account + admin.
- ⚠️ Fresh cut flowers (HSN 0603) are generally GST-exempt, but bouquets, arrangements, vases and delivery charges may be taxed differently. **Confirm rates with your CA** — the system lets you set them per product.

## 6. Delivery (own staff)

- `DeliveryZone` (pincodes, fee, same-day allowed) and `DeliverySlot` (time window, capacity, cut-off time).
- `BlackoutDate` for closed days; peak-day capacity override (Valentine's, Mother's Day).
- Checkout shows only slots with remaining capacity and not past cut-off.
- **Same-day cut-off** is a setting (`sameDayCutoff`, default `14:00`) so you can decide later and change it anytime; per-slot `cutoffTime` overrides it.
- Admin assigns orders to a `DELIVERY` user (single or bulk, by date/slot/zone).
- Rider page `/delivery`: list for today sorted by slot, tap-to-call, Google Maps link, status buttons.
- Proof of delivery: 4-digit OTP sent to customer (optional) or photo / recipient name.
- Customer gets SMS/email at **Out for delivery** and **Delivered**.

## 7. Admin dashboard (MVP)

- KPIs: today's orders, revenue, pending deliveries, low stock
- Orders table: filter by status/date/type, bulk status update, packing slip print
- Order detail: items, payment info, status timeline, notes, refund
- Products/variants/categories CRUD with images
- Inventory batches (arrival date → freshness), low-stock alerts
- Customers + wholesale approval queue
- Delivery zones/slots, coupons, settings

## 7a. SEO panel (`/admin/seo`, roles SEO + ADMIN)

| Section | What the SEO team edits |
|---|---|
| Pages SEO | Meta title/description, canonical, OG image, noindex for fixed routes (`RouteSeo`: home, /wholesale, /contact…) |
| Categories & products | Meta tags, top/bottom SEO copy, FAQs (`SeoMeta` linked 1:1) — not price/stock |
| Landing pages | City/area pages (e.g. `/flower-delivery-in-<area>`), occasion pages, About, policies (`Page`) |
| Blog | Posts with cover, tags, meta, draft/publish (`BlogPost`) |
| Banners | Homepage hero & offer banners with alt text and schedule (`Banner`) |
| Redirects | 301/302 rules, hit counter; applied in `middleware.ts` (cached) |
| Technical | robots.txt rules, sitemap preview, Google Search Console / GA4 / Meta Pixel IDs, verification tags (`Setting`) |

Built-in SEO in code (not editable, always on):
- Next.js `generateMetadata` on every route reading `SeoMeta` with sensible fallbacks (product name + city + "| Floral Art").
- `app/sitemap.ts` (products, categories, pages, blog; split if > 5,000 URLs) and `app/robots.ts`.
- JSON-LD: `Organization`/`LocalBusiness` (Florist), `Product` + `Offer` + `AggregateRating`, `BreadcrumbList`, `FAQPage`, `BlogPosting`.
- Clean slugs, breadcrumbs, canonical URLs, filtered listing URLs `noindex`.
- Server-rendered pages, optimised images, Core Web Vitals budget (LCP < 2.5s on 4G).
- Character counters + live Google snippet preview in the editor; on-save revalidation (`revalidatePath`) so changes go live instantly.
- Audit trail: `updatedById` / `updatedAt` on SEO records.

## 8. Security

- Secrets only in Hostinger env vars; `.env` git-ignored.
- Razorpay signature verification (HMAC-SHA256) on both verify and webhook.
- Server-side role checks in every admin server action (not only middleware).
- Zod validation on all inputs; Prisma prevents SQL injection.
- Rate-limit OTP and checkout endpoints.

## 9. Environment variables

```
DATABASE_URL="mysql://user:pass@localhost:3306/floral_art"
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
SMTP_HOST= SMTP_PORT= SMTP_USER= SMTP_PASS=
CRON_SECRET=
NEXT_PUBLIC_SITE_URL=
```

## 10. Phases

- **MVP:** auth, catalogue, cart, checkout + Razorpay, webhook, confirmation email, admin orders/products/status.
- **Phase 2:** wholesale approval & tiers, inventory batches, SMS/WhatsApp, coupons, reports, GST invoices PDF.
- **Phase 3:** flower subscriptions, delivery staff view, analytics.

## Decisions
- Delivery: own staff (DELIVERY role + rider page)
- Wholesale: quantity tiers, prepaid only
- GST registered: tax invoices with CGST/SGST/IGST
- Same-day cut-off: undecided → configurable setting, default 14:00

- Brand: logo in `assets/brand/logo.jpg`; olive/sage palette; fnp.com-style layout (see `DESIGN.md`)
- SEO team gets its own role and panel

## Open questions
1. ThemeForest templates — optional now: layout follows fnp-style patterns in `DESIGN.md`; a template only speeds up building
2. Vector logo (SVG/AI) for crisp header and exact colours
3. GST rates per product type (confirm with CA)
