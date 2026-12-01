import { z } from "zod";

const optText = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));
const optUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//.test(v) || v.startsWith("/"), "Use a full https:// link or a path starting with /")
  .optional()
  .transform((v) => (v ? v : null));

export const seoSchema = z
  .object({
    path: z.string().max(200).optional(),
    productId: z.string().max(40).optional(),
    metaTitle: optText(70),
    metaDescription: optText(170),
    keywords: optText(300),
    canonicalUrl: optUrl,
    ogTitle: optText(100),
    ogDescription: optText(300),
    ogImage: optUrl,
    noIndex: z.boolean(),
    noFollow: z.boolean(),
  })
  .refine((v) => !!v.path !== !!v.productId, "Choose a page or a product");

/** "/old-page" style paths only; stored lower-case without a trailing slash. */
const pathSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^\/[a-z0-9\-._~/%]*$/, "Start with / and use only letters, numbers, - and /")
  .max(300)
  .transform((p) => (p.length > 1 ? p.replace(/\/+$/, "") : p));

export const redirectSchema = z
  .object({
    fromPath: pathSchema,
    toPath: z.string().trim().max(500).refine((v) => v.startsWith("/") || /^https:\/\//.test(v), "Go to: a path starting with / or an https:// link"),
    statusCode: z.coerce.number().refine((n) => n === 301 || n === 302),
  })
  .refine((v) => v.fromPath !== v.toPath, "From and To can't be the same");
