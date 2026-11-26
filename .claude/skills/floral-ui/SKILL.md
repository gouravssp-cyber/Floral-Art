---
name: floral-ui
description: Build or review any Floral Art storefront or admin UI (pages, components, layouts). Use before writing JSX/Tailwind for this project.
---

# Floral Art UI

1. Read `docs/DESIGN.md` for tokens, fonts and page patterns.
2. Use Tailwind theme tokens (`bg-surface`, `text-primary`, …) — never raw hex in components.
3. Headings serif (Cormorant/Playfair), UI sans (Inter/Manrope).
4. Mobile-first: design at 375px, then `md:` / `lg:`.
5. Images via `next/image` with meaningful `alt`, `sizes`, and WebP.
6. Every interactive element: visible focus state, keyboard reachable, label/aria-label.
7. States to always design: loading (skeleton), empty, error, success.
8. Money shown with `formatINR(paise)`; never compute prices in the client.
9. Reuse `src/components/ui/*` before creating new primitives.
10. After building, open the page in the browser preview at mobile (375px) and desktop widths and screenshot both to check.

Storefront specifics: pincode check, delivery date + slot picker, gift message, add-ons, sticky mobile add-to-cart, GST breakup at checkout.
Admin specifics: dense data tables with filters, status badges coloured by order status, confirm dialogs for destructive/irreversible actions (refund, cancel).
