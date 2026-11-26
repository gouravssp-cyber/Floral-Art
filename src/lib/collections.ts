/**
 * Storefront collections behind /shop/[slug] and /occasions/[key].
 * A collection is either a DB category, a tag, or both. Copy here is the default — the SEO team
 * can override titles/descriptions per route later via RouteSeo.
 */
export type Collection = {
  slug: string;
  title: string;
  heading?: string;
  description: string;
  categorySlug?: string;
  tag?: string;
  /** Show the newest products first by default. */
  newestFirst?: boolean;
};

export const SHOP_COLLECTIONS: Collection[] = [
  { slug: "bouquets", title: "Flower Bouquets", description: "Hand-tied bouquets of roses, lilies, carnations and seasonal blooms, wrapped and delivered fresh across Delhi NCR.", categorySlug: "bouquets" },
  { slug: "arrangements", title: "Vase & Box Arrangements", description: "Florist-designed arrangements in vases, bowls and gift boxes — ready to display the moment they arrive.", categorySlug: "arrangements" },
  { slug: "flowers", title: "Fresh Flower Stems", heading: "Fresh stems by the piece", description: "Buy fresh cut flowers by the stem or bunch — roses, lilies, orchids, hydrangeas and more, sourced every morning. Ideal for DIY arrangements and events.", categorySlug: "fresh-flowers" },
  { slug: "fresh-flowers", title: "Fresh Flower Stems", description: "Fresh cut flowers by the stem or bunch, sourced every morning.", categorySlug: "fresh-flowers" },
  { slug: "lucky-bamboo", title: "Lucky Bamboo", description: "Easy-care lucky bamboo for homes, offices and housewarming gifts.", categorySlug: "lucky-bamboo" },
  { slug: "plants", title: "Plants & Lucky Bamboo", description: "Easy-care lucky bamboo for homes, offices and housewarming gifts.", categorySlug: "lucky-bamboo" },
  { slug: "same-day", title: "Same-Day Flower Delivery", heading: "Same-day delivery", description: "Order before 2 PM for delivery today in Delhi and Gurugram. Freshly prepared by our florists and hand-delivered.", tag: "same-day" },
  { slug: "bestsellers", title: "Bestselling Flowers", heading: "Bestsellers", description: "Our customers' favourite bouquets and arrangements.", tag: "bestseller" },
  { slug: "premium", title: "Premium Flowers & Luxury Arrangements", heading: "Premium collection", description: "Grand bouquets, statement arrangements and our most luxurious blooms.", tag: "premium" },
  { slug: "new", title: "New Arrivals", description: "The latest designs from the Floral Art studio.", tag: "new", newestFirst: true },
  { slug: "roses", title: "Roses", heading: "Roses", description: "Red, pink, peach and white roses — bouquets, arrangements and single stems.", tag: "rose" },
  { slug: "lilies", title: "Lilies", heading: "Lilies", description: "Fragrant oriental and Asiatic lilies in bouquets, vases and by the stem.", tag: "lily" },
  { slug: "orchids", title: "Orchids", description: "Elegant orchid stems and arrangements.", tag: "orchid" },
  { slug: "hydrangeas", title: "Hydrangeas", description: "Full, cloud-like hydrangeas — a florist favourite for volume.", tag: "hydrangea" },
];

export const OCCASIONS: Collection[] = [
  { slug: "birthday", title: "Birthday Flowers", heading: "Birthday flowers", description: "Bright, cheerful bouquets and arrangements to make their birthday special — with same-day and midnight delivery.", tag: "birthday" },
  { slug: "anniversary", title: "Anniversary Flowers", heading: "Anniversary flowers", description: "Romantic roses and elegant arrangements to celebrate your years together.", tag: "anniversary" },
  { slug: "love", title: "Love & Romance Flowers", heading: "Love & romance", description: "Red roses, pink roses and heartfelt arrangements to say I love you.", tag: "love" },
  { slug: "congratulations", title: "Congratulations Flowers", heading: "Congratulations", description: "Celebrate a new job, new home or big win with flowers that match the moment.", tag: "congratulations" },
  { slug: "sympathy", title: "Sympathy & Condolence Flowers", heading: "Sympathy & condolence", description: "Calm white lilies and gentle arrangements to express your condolences with grace.", tag: "sympathy" },
  { slug: "get-well", title: "Get Well Soon Flowers", heading: "Get well soon", description: "Sunny, uplifting flowers to brighten a recovery.", tag: "get-well" },
];

export function findShopCollection(slug: string) {
  return SHOP_COLLECTIONS.find((c) => c.slug === slug);
}

export function findOccasion(slug: string) {
  return OCCASIONS.find((c) => c.slug === slug);
}
