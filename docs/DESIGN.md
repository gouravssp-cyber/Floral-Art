# Floral Art — Design Guide

**Brand:** Floral Art — *Flowers & Decor*. Logo: `assets/brand/logo.jpg` (script wordmark + lily, olive/sage).

**Layout model:** fnp.com-style gifting store — dense, conversion-focused, location-first, icon category strip, many carousels.
**Look & feel:** our own — olive/sage palette from the logo, softer and more premium than FNP.
Use the references (fnp.com, interflora.in, 1magnolialane.com, casafleur.in) for *structure and UX patterns only*. Never reuse their logos, photos, icons, copy, colours or brand names.

## Brand tokens (from the logo)

```css
:root {
  --color-bg: #FCFBF7;          /* warm off-white */
  --color-surface: #F3F4EC;     /* pale sage tint (cards, sections) */
  --color-text: #2B2E22;        /* deep olive-charcoal */
  --color-muted: #6F7263;
  --color-primary: #6B7548;     /* logo olive — buttons, links, active */
  --color-primary-hover: #565E39;
  --color-primary-fg: #FFFFFF;
  --color-secondary: #D9DFC4;   /* logo petal sage — chips, highlights */
  --color-accent: #C9A46A;      /* soft gold — offers, "Luxe", badges */
  --color-blush: #E9C9C3;       /* occasional warm accent (romance/occasions) */
  --color-border: #E4E6DA;
  --color-success: #4F7A4B;
  --color-danger: #B3413B;
  --radius-card: 12px;          /* FNP-style rounded cards */
  --radius-pill: 999px;
}
```

- **Logo/brand script:** only in the logo image — never set body text in script.
- **Headings:** `Cormorant Garamond` (600) — elegant, matches the logo.
- **UI/body:** `Inter` (FNP uses Inter too; clean at small sizes).
- Small caps letter-spaced labels echo "FLOWERS & DECOR".
- Exact hex values should be re-sampled from the vector logo file when available.

### Festive (seasonal only)
Used only by the Christmas decoration and intro (`src/components/festive/`), never for normal UI:
`festive-night #0c1a14`, `festive-pine #1f4a32`, `festive-pine-light #2f6b45`, `festive-red #a8202e`, `champagne #e8cf9a` (plus brand `gold`).
Switched in Admin → Settings → Festive decoration (Automatic = 1 Dec – 6 Jan IST). Decoration is aria-hidden, never takes clicks,
and stops for "reduce motion"; the home-page intro shows once per browser session, skips crawlers/speed tests, and can be
previewed with `/?xmas-intro` (`/?xmas-intro=hold` keeps it on screen).

## Storefront layout (fnp-style, adapted)

### Header (sticky)
- Row 1: **Logo** · **"Where to deliver?" pincode/city selector** (stored in cookie, filters same-day products) · big **search bar** · Offers · Wholesale · Account · Cart (count).
- Row 2: category nav with mega-menus — Flowers · Bouquets · Arrangements · Combos (flowers + cake/chocolate) · Plants · Occasions · Decor & Events · Wholesale.
- Thin announcement bar above: same-day cut-off countdown ("Order in 2h 15m for same-day delivery").

### Homepage (order)
1. **Icon category strip** — round icons: Same Day, Roses, Bouquets, Arrangements, Combos, Plants, Decor, Wholesale, New
2. **Hero banner carousel** (3–5 slides, editable from CMS)
3. **Gifts for every occasion** — tile row (Birthday, Anniversary, Love, Congratulations, Sympathy, Get Well)
4. **Bestsellers** carousel
5. **Shop by flower** — Roses, Lilies, Orchids, Carnations, Gerberas, Tulips, Mixed
6. **Designer / premium collection** banner
7. **Flowers for everyone** — Her, Him, Mom, Friends, Kids
8. **New arrivals** carousel
9. **Offers** strip (coupon cards)
10. **Decor & events** band (weddings, venue decor, corporate) → enquiry form
11. **Wholesale for florists, hotels, events** band → wholesale signup
12. **Customer stories / reviews**
13. **SEO content block + FAQ** (managed by SEO team, collapsible "Read more")
14. **Footer** — link directory (occasions, flowers, cities/areas served), policies, contact, WhatsApp, payment icons, business details

### Product card (`src/components/shop/product-card.tsx`)
- **ProductCard** (grids/carousels): 20px-radius card in one of five tones — `ivory`, `blush`, `sage`, `olive`, `ink` — rotated with `TONE_CYCLE` so rows feel curated. 4:5 image (optional arch top), badge pill (Sale = red, Bestseller = gold, Premium = ink/gold, New Arrival = olive), wishlist heart, Cormorant name, small-caps tagline, price with MRP strike + % off, full-width pill "Add to cart".
- **ProductFeatureCard** (homepage Signature collection): wide editorial card, image left/right, eyebrow + gold rule, large serif name, one-line blurb, price, Add to cart + "View details →". Stacks below ~576px via container queries.
- **Never show star ratings or review counts unless they come from real customer reviews.**

### Listing page
Filter sidebar (desktop) / bottom-sheet (mobile): price, flower type, colour, occasion, same-day; sort; product grid; SEO text block at bottom.

### Product page
Gallery · title, rating, price · variant (stems/bunch size) · **pincode check** · **delivery date + time slot** (standard / fixed time / midnight) · add-ons ("Make it extra special": cake, chocolates, greeting card, vase) · gift message + sender name · sticky Add to cart / Buy now on mobile · tabs: Description, Care instructions, Delivery info · wholesale tier table for wholesale users · "You may also like" · FAQ (SEO-editable).

### Cart & checkout
Single-page: address → delivery slot recap → message → coupon → summary with GST breakup → Razorpay.

### Global
- Floating WhatsApp button
- Mobile-first, bottom tab bar on mobile (Home, Categories, Search, Cart, Account)
- `next/image`, WebP, lazy loading; skeleton loaders
- Accessibility: 4.5:1 contrast (olive on white passes for text ≥ 16px — verify), focus rings, alt text

## Admin / SEO panels
Same tokens, denser sans-serif UI, sidebar navigation. See `ARCHITECTURE.md` §7–7a.
