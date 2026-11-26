import type { ProductCardData } from "@/components/shop/product-card";

/**
 * TEMPORARY demo catalogue until products are read from the database.
 * Stems/bunches use Floral Art's real price list; bouquets/combos are sample products.
 * Photos: free Unsplash images (Unsplash License) in /public/images/demo — replace with Floral Art's own photos.
 */
const img = (slug: string) => `/images/demo/${slug}.webp`;

export type DemoProduct = ProductCardData & { category: "stems" | "bouquets" | "arrangements" | "combos" | "bamboo"; occasions?: string[] };

export const DEMO_PRODUCTS: DemoProduct[] = [
  // Bouquets, arrangements & combos (sample products)
  { slug: "blush-pink-rose-bouquet", name: "Blush Pink Rose Bouquet", price: 129900, mrp: 149900, image: img("pink-rose-bouquet"), rating: 4.8, reviews: 212, sameDay: true, badge: "Bestseller", category: "bouquets", occasions: ["love", "birthday", "anniversary"] },
  { slug: "garden-medley-bouquet", name: "Garden Medley Bouquet", price: 149900, image: img("mixed-bouquet"), rating: 4.7, reviews: 96, sameDay: true, category: "bouquets", occasions: ["birthday", "congratulations"] },
  { slug: "olive-grove-vase-arrangement", name: "Olive Grove Vase Arrangement", price: 249900, mrp: 279900, image: img("vase-arrangement"), rating: 4.9, reviews: 44, badge: "Premium", category: "arrangements", occasions: ["anniversary", "congratulations"] },
  { slug: "roses-and-celebration-cake", name: "Red Roses & Celebration Cake", price: 189900, image: img("roses-and-cake"), rating: 4.6, reviews: 130, sameDay: true, category: "combos", occasions: ["birthday", "anniversary"] },
  { slug: "roses-and-chocolates", name: "Roses & Chocolate Box", price: 159900, mrp: 179900, image: img("roses-and-chocolates"), rating: 4.7, reviews: 88, sameDay: true, category: "combos", occasions: ["love", "birthday"] },
  { slug: "sunshine-sunflower-bouquet", name: "Sunshine Sunflower Bouquet", price: 119900, image: img("sunflower-bouquet"), rating: 4.6, reviews: 57, sameDay: true, category: "bouquets", occasions: ["get-well", "congratulations"] },
  { slug: "white-lily-serenity", name: "White Lily Serenity Arrangement", price: 199900, image: img("white-lily-arrangement"), rating: 4.8, reviews: 31, category: "arrangements", occasions: ["sympathy"] },
  { slug: "tulip-spring-bouquet", name: "Spring Tulip Bouquet", price: 229900, image: img("tulip-bouquet"), rating: 4.7, reviews: 19, badge: "New", category: "bouquets", occasions: ["love", "birthday"] },
  { slug: "gerbera-joy-bunch", name: "Gerbera Joy Bunch", price: 89900, image: img("gerbera"), rating: 4.5, reviews: 73, sameDay: true, category: "bouquets", occasions: ["get-well", "birthday"] },

  // Fresh stems — Floral Art price list
  { slug: "dutch-rose", name: "Dutch Rose", price: 5000, unit: "stem", image: img("dutch-rose"), rating: 4.8, reviews: 124, sameDay: true, category: "stems" },
  { slug: "carnation", name: "Carnation", price: 5000, unit: "stem", image: img("carnation"), rating: 4.4, reviews: 66, sameDay: true, category: "stems" },
  { slug: "bird-of-paradise", name: "Bird of Paradise", price: 18000, unit: "stem", image: img("bird-of-paradise"), rating: 4.5, reviews: 17, category: "stems" },
  { slug: "daisy", name: "Daisy", price: 70000, unit: "bunch of 10", image: img("daisy"), rating: 4.6, reviews: 29, sameDay: true, category: "stems" },
  { slug: "orchid", name: "Orchid", price: 10000, unit: "stem", image: img("orchid"), rating: 4.6, reviews: 41, sameDay: true, category: "stems" },
  { slug: "oriental-lily", name: "Oriental Lily", price: 25000, unit: "stem", image: img("oriental-lily"), rating: 4.7, reviews: 58, sameDay: true, category: "stems" },
  { slug: "asiatic-lily", name: "Asiatic Lily", price: 18000, unit: "stem", image: img("asiatic-lily"), rating: 4.5, reviews: 22, category: "stems" },
  { slug: "hydrangea", name: "Hydrangea", price: 80000, unit: "stem", image: img("hydrangea"), rating: 4.9, reviews: 23, badge: "Premium", category: "stems" },
  { slug: "hydrangea-jumbo", name: "Hydrangea Jumbo", price: 100000, unit: "stem", image: img("hydrangea-jumbo"), rating: 4.9, reviews: 9, category: "stems" },
  { slug: "chrysanthemum", name: "Chrysanthemum", price: 4000, unit: "stem", image: img("chrysanthemum"), rating: 4.3, reviews: 38, sameDay: true, category: "stems" },
  { slug: "heliconia", name: "Heliconia", price: 25000, unit: "stem", image: img("heliconia"), rating: 4.6, reviews: 11, category: "stems" },
  { slug: "eustoma-lisianthus", name: "Eustoma (Lisianthus)", price: 120000, unit: "bunch", image: img("eustoma-lisianthus"), rating: 4.8, reviews: 12, category: "stems" },
  { slug: "stock-flower", name: "Stock Flower", price: 16000, unit: "stem", image: img("stock-flower"), rating: 4.4, reviews: 8, category: "stems" },
  { slug: "spray-carnation", name: "Spray Carnation", price: 100000, unit: "bunch", image: img("spray-carnation"), rating: 4.5, reviews: 14, category: "stems" },

  // Lucky bamboo — Floral Art price list
  { slug: "dancing-bamboo", name: "Dancing Bamboo", price: 30000, image: img("dancing-bamboo"), rating: 4.6, reviews: 35, sameDay: true, category: "bamboo" },
  { slug: "two-layer-bamboo-with-vase", name: "Two Layer Bamboo with Vase", price: 30000, image: img("two-layer-bamboo"), rating: 4.5, reviews: 21, category: "bamboo" },
  { slug: "three-layer-bamboo-with-vase", name: "Three Layer Bamboo with Vase", price: 45000, image: img("three-layer-bamboo"), rating: 4.7, reviews: 16, category: "bamboo" },
];

export const DEMO_OCCASIONS = [
  { key: "birthday", label: "Birthday", image: img("occasion-birthday") },
  { key: "anniversary", label: "Anniversary", image: img("occasion-anniversary") },
  { key: "love", label: "Love & Romance", image: img("occasion-love") },
  { key: "congratulations", label: "Congratulations", image: img("occasion-congratulations") },
  { key: "sympathy", label: "Sympathy", image: img("occasion-sympathy") },
  { key: "get-well", label: "Get Well", image: img("occasion-get-well") },
];

/** Floral Art's own photos (client-supplied) in /public/images/products. */
const own = (slug: string) => `/images/products/${slug}.jpg`;

export const DEMO_CATEGORIES = [
  { label: "Same Day", href: "/shop/same-day", image: own("pink-carnation-bouquet") },
  { label: "Roses", href: "/shop/roses", image: own("classic-red-roses-bouquet") },
  { label: "Lilies", href: "/shop/lilies", image: own("stargazer-lily-vase") },
  { label: "Bouquets", href: "/shop/bouquets", image: own("pink-lily-medley-bouquet") },
  { label: "Arrangements", href: "/shop/arrangements", image: own("pastel-garden-vase") },
  { label: "Premium", href: "/shop/premium", image: own("hundred-pink-roses-bouquet") },
  { label: "Fresh Stems", href: "/shop/flowers", image: img("dutch-rose") },
  { label: "Lucky Bamboo", href: "/shop/lucky-bamboo", image: img("dancing-bamboo") },
  { label: "Decor", href: "/decor-events", image: own("decor-floral-mandap") },
  { label: "New", href: "/shop/new", image: own("crimson-pampas-arrangement"), badge: "New" },
];

/** Hero slides — will come from the CMS `Banner` table (placement "home_hero"). */
export const DEMO_HERO_SLIDES = [
  {
    image: img("hero"),
    alt: "Fresh roses and seasonal flowers in a florist's studio",
    eyebrow: "FLOWERS & DECOR",
    title: "Fresh blooms, artfully delivered",
    text: "Roses, lilies, orchids and more — for every occasion, delivered across Delhi NCR.",
    cta: { label: "Shop Now", href: "/shop/bouquets" },
    secondaryCta: { label: "Same-day delivery", href: "/shop/same-day" },
  },
  {
    image: own("pastel-garden-vase"),
    alt: "Pastel arrangement of lilies, lisianthus and carnations by Floral Art",
    eyebrow: "HANDCRAFTED BY OUR FLORISTS",
    title: "Say it with flowers, beautifully",
    text: "Birthdays, anniversaries and just-because moments — arranged fresh in our Gurugram studio.",
    cta: { label: "Explore Arrangements", href: "/shop/arrangements" },
    secondaryCta: { label: "Shop by occasion", href: "/occasions" },
  },
  {
    image: own("decor-floral-mandap"),
    alt: "Floral mandap decor with roses and hanging garlands by Floral Art",
    eyebrow: "DECOR & EVENTS",
    title: "Floral decor for your celebrations",
    text: "Weddings, pujas, home functions and corporate events — designed and installed by Floral Art.",
    cta: { label: "Decor enquiry", href: "/decor-events" },
    secondaryCta: { label: "Wholesale flowers", href: "/wholesale" },
  },
];

export const DEMO_IMAGES = {
  hero: img("hero"),
  decor: own("decor-entrance-garland"),
  wholesale: img("band-wholesale"),
};

/** Decor & events portfolio (client photos). */
export const DECOR_GALLERY = [
  { image: own("decor-floral-mandap"), alt: "Floral mandap with roses, chrysanthemums and hanging garlands" },
  { image: own("decor-entrance-garland"), alt: "Entrance arch dressed in white and pink carnation garlands with lotus" },
  { image: own("decor-rose-heart"), alt: "Giant heart made of red roses with gerbera border" },
  { image: own("decor-table-runner"), alt: "Dining table runner of white roses, lisianthus and greenery" },
];

export const DEMO_SLOTS = [
  { id: "morning", label: "9 AM – 12 PM", cutoffTime: "08:00", extraFee: 0 },
  { id: "afternoon", label: "12 PM – 4 PM", cutoffTime: "11:00", extraFee: 0 },
  { id: "evening", label: "4 PM – 9 PM", cutoffTime: "14:00", extraFee: 0 },
  { id: "midnight", label: "Midnight 11 PM – 12 AM", cutoffTime: "18:00", extraFee: 20000 },
];
