/**
 * Seed catalogue:
 *  - Floral Art's own bouquets & arrangements (client photos in /public/images/products).
 *    PRICES FOR THESE ARE PLACEHOLDERS — set the real prices in Admin → Products.
 *  - Fresh stems & lucky bamboo from the client's price list (stock photos in /public/images/demo).
 * Business details (GSTIN, address, bank) are NOT seeded — enter them in Admin → Settings.
 * Safe to re-run: existing products keep their admin-edited prices and stock.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

type Item = {
  name: string;
  slug?: string;
  variant: string;
  rupees: number;
  mrp?: number;
  image: string; // path under /public
  description: string;
  tags: string[];
};

const own = (f: string) => `/images/products/${f}.jpg`;
const stock = (f: string) => `/images/demo/${f}.webp`;

const BOUQUETS: Item[] = [
  { name: "Classic Red Roses Bouquet", variant: "Standard", rupees: 1999, image: own("classic-red-roses-bouquet"), description: "Deep red roses hand-tied with baby's breath and wrapped in black-and-white paper — a timeless way to say I love you.", tags: ["rose", "love", "anniversary", "same-day", "bestseller"] },
  { name: "100 Pink Roses Bouquet", variant: "100 stems", rupees: 6999, image: own("hundred-pink-roses-bouquet"), description: "A grand bouquet of one hundred soft pink roses framed with baby's breath and gold-edged wrapping. Made to order.", tags: ["rose", "love", "anniversary", "premium"] },
  { name: "Pink Carnation Bouquet", variant: "Standard", rupees: 1299, image: own("pink-carnation-bouquet"), description: "Ruffled pink carnations with baby's breath and fresh greens, wrapped in pink and gold.", tags: ["birthday", "love", "same-day", "bestseller"] },
  { name: "Pink Lily Medley Bouquet", variant: "Standard", rupees: 1899, image: own("pink-lily-medley-bouquet"), description: "Stargazer lilies with pink roses, carnations, lisianthus and limonium in a soft blush wrap.", tags: ["lily", "birthday", "congratulations", "same-day"] },
  { name: "Sunshine Lily Bouquet", variant: "Standard", rupees: 1999, image: own("sunshine-lily-bouquet"), description: "White oriental lilies with yellow button chrysanthemums, lilac daisies and a cloud of baby's breath.", tags: ["lily", "get-well", "congratulations", "birthday"] },
  { name: "White Serenity Bouquet", variant: "Standard", rupees: 2199, image: own("white-serenity-bouquet"), description: "Fragrant white lilies, tuberoses, carnations and chrysanthemums in white-and-gold paper — calm and graceful.", tags: ["lily", "sympathy"] },
];

const ARRANGEMENTS: Item[] = [
  { name: "Blush Box Arrangement", variant: "In gift box", rupees: 2499, mrp: 2799, image: own("blush-box-arrangement"), description: "Pink and white roses, lisianthus, carnations and lilac chrysanthemums with eucalyptus, arranged in a pink gift box.", tags: ["rose", "birthday", "anniversary", "same-day", "bestseller"] },
  { name: "Stargazer Lily Vase", variant: "With vase", rupees: 1999, image: own("stargazer-lily-vase"), description: "Pink stargazer lilies with fern and limonium in a glass vase, finished with a satin bow.", tags: ["lily", "congratulations", "anniversary", "same-day"] },
  { name: "Pastel Garden Vase", variant: "With vase", rupees: 3499, image: own("pastel-garden-vase"), description: "A generous pastel arrangement of lilies, lisianthus, carnations, chrysanthemums and roses in a woven-glass vase.", tags: ["lily", "congratulations", "birthday", "premium"] },
  { name: "Crimson Pampas Arrangement", variant: "With vase", rupees: 3999, image: own("crimson-pampas-arrangement"), description: "A dramatic red statement piece — roses, gerberas, carnations and chrysanthemums with crimson pampas and eucalyptus.", tags: ["rose", "love", "anniversary", "premium", "new"] },
  { name: "Peach Blush Roses Vase", variant: "With vase", rupees: 2299, image: own("peach-blush-roses-vase"), description: "Peach and pink roses with purple asters in a glass vase tied with Floral Art ribbon.", tags: ["rose", "birthday", "love", "same-day", "new"] },
  { name: "Petite Pink Bowl", variant: "In bowl", rupees: 1499, image: own("petite-pink-bowl"), description: "A sweet table arrangement of pink roses, carnations, lisianthus and button chrysanthemums in a pink bowl.", tags: ["rose", "birthday", "get-well", "same-day"] },
];

const FLOWERS: Item[] = [
  { name: "Dutch Rose", variant: "Per stem", rupees: 50, image: stock("dutch-rose"), description: "Long-stemmed Dutch roses with large, velvety heads — the classic choice for bouquets and centrepieces.", tags: ["rose", "same-day"] },
  { name: "Carnation", variant: "Per stem", rupees: 50, image: stock("carnation"), description: "Ruffled, long-lasting carnations in fresh seasonal colours.", tags: ["same-day"] },
  { name: "Bird of Paradise", variant: "Per stem", rupees: 180, image: stock("bird-of-paradise"), description: "A striking tropical bloom with bold orange and blue petals — perfect for statement arrangements.", tags: ["exotic"] },
  { name: "Daisy", variant: "Bunch of 10 stems", rupees: 700, image: stock("daisy"), description: "Cheerful daisies, ten stems to a bunch.", tags: ["same-day"] },
  { name: "Orchid", variant: "Per stem", rupees: 100, image: stock("orchid"), description: "Elegant orchid stems with multiple blooms, ideal for modern arrangements.", tags: ["orchid", "same-day"] },
  { name: "Oriental Lily", variant: "Per stem", rupees: 250, image: stock("oriental-lily"), description: "Large, fragrant oriental lilies that open beautifully over several days.", tags: ["lily", "same-day"] },
  { name: "Asiatic Lily", variant: "Per stem", rupees: 180, image: stock("asiatic-lily"), description: "Bright, upward-facing Asiatic lilies with little to no fragrance.", tags: ["lily"] },
  { name: "Hydrangea", variant: "Per stem", rupees: 800, image: stock("hydrangea"), description: "Full, cloud-like hydrangea heads — a florist favourite for volume.", tags: ["hydrangea", "premium"] },
  { name: "Hydrangea Jumbo", variant: "Per stem", rupees: 1000, image: stock("hydrangea-jumbo"), description: "Our largest hydrangea heads for luxury arrangements and events.", tags: ["hydrangea", "premium"] },
  { name: "Chrysanthemum", variant: "Per stem", rupees: 40, image: stock("chrysanthemum"), description: "Hardy, long-lasting chrysanthemums in seasonal colours.", tags: ["same-day"] },
  { name: "Heliconia", variant: "Per stem", rupees: 250, image: stock("heliconia"), description: "Exotic heliconia with vivid, sculptural bracts.", tags: ["exotic"] },
  { name: "Eustoma (Lisianthus)", variant: "Per bunch", rupees: 1200, image: stock("eustoma-lisianthus"), description: "Soft, rose-like lisianthus blooms — delicate and long-lasting.", tags: ["premium"] },
  { name: "Stock Flower", variant: "Per stem", rupees: 160, image: stock("stock-flower"), description: "Fragrant, densely packed stock flower spikes.", tags: [] },
  { name: "Spray Carnation", variant: "Per bunch", rupees: 1000, image: stock("spray-carnation"), description: "Multiple petite carnation heads on every stem.", tags: [] },
];

const BAMBOO: Item[] = [
  { name: "Dancing Bamboo", variant: "Standard", rupees: 300, image: stock("dancing-bamboo"), description: "Easy-care lucky bamboo, a popular gift for new homes and offices.", tags: ["plant", "congratulations", "same-day"] },
  { name: "Two Layer Bamboo with Vase", variant: "With vase", rupees: 300, image: stock("two-layer-bamboo"), description: "Two-tier lucky bamboo arrangement, supplied with a vase.", tags: ["plant", "congratulations"] },
  { name: "Three Layer Bamboo with Vase", variant: "With vase", rupees: 450, image: stock("three-layer-bamboo"), description: "Three-tier lucky bamboo arrangement, supplied with a vase.", tags: ["plant", "congratulations"] },
];

/** Earlier stock-photo sample products — hidden now that the client's own products exist. */
const RETIRED_SAMPLES = [
  "blush-pink-rose-bouquet", "garden-medley-bouquet", "tulip-spring-bouquet", "sunshine-sunflower-bouquet", "gerbera-joy-bunch",
  "olive-grove-vase-arrangement", "white-lily-serenity", "roses-and-celebration-cake", "roses-and-chocolates",
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function seedCategory(name: string, items: Item[], sortOrder: number) {
  const category = await db.category.upsert({
    where: { slug: slugify(name) },
    update: { sortOrder },
    create: { name, slug: slugify(name), sortOrder },
  });
  for (const it of items) {
    const slug = it.slug ?? slugify(it.name);
    const existing = await db.product.findUnique({ where: { slug } });
    if (!existing) {
      await db.product.create({
        data: {
          name: it.name,
          slug,
          description: it.description,
          categoryId: category.id,
          hsnCode: "0603",
          tags: it.tags,
          images: { create: { url: it.image, alt: it.name, sortOrder: 0 } },
          variants: {
            create: { name: it.variant, sku: `FA-${slug}`.toUpperCase().slice(0, 40), priceRetail: it.rupees * 100, mrp: it.mrp ? it.mrp * 100 : null, stock: 0 },
          },
        },
      });
    } else {
      // Keep admin edits to price/stock; fill in tags, description and image if missing.
      await db.product.update({
        where: { id: existing.id },
        data: {
          tags: existing.tags ?? it.tags,
          description: existing.description ?? it.description,
        },
      });
      if ((await db.productImage.count({ where: { productId: existing.id } })) === 0) {
        await db.productImage.create({ data: { productId: existing.id, url: it.image, alt: it.name } });
      }
    }
  }
}

async function seedDelivery() {
  if ((await db.deliveryZone.count()) === 0) {
    await db.deliveryZone.createMany({
      data: [
        { name: "Delhi", pincodes: ["110*"], fee: 0, sameDay: true },
        { name: "Gurugram", pincodes: ["122*"], fee: 9900, sameDay: true },
        { name: "Noida", pincodes: ["201301", "201303", "201304", "201305", "201307", "201309", "201310"], fee: 14900, sameDay: false },
      ],
    });
  }
  if ((await db.deliverySlot.count()) === 0) {
    await db.deliverySlot.createMany({
      data: [
        { label: "9 AM – 12 PM", startTime: "09:00", endTime: "12:00", cutoffTime: "08:00", capacity: 40 },
        { label: "12 PM – 4 PM", startTime: "12:00", endTime: "16:00", cutoffTime: "11:00", capacity: 40 },
        { label: "4 PM – 9 PM", startTime: "16:00", endTime: "21:00", cutoffTime: "14:00", capacity: 40 },
        { label: "Midnight 11 PM – 12 AM", startTime: "23:00", endTime: "23:59", cutoffTime: "18:00", capacity: 15, extraFee: 20000 },
      ],
    });
  }
}

async function main() {
  await seedCategory("Bouquets", BOUQUETS, 1);
  await seedCategory("Arrangements", ARRANGEMENTS, 2);
  await seedCategory("Fresh Flowers", FLOWERS, 4);
  await seedCategory("Lucky Bamboo", BAMBOO, 5);
  await db.product.updateMany({ where: { slug: { in: RETIRED_SAMPLES } }, data: { isActive: false } });
  await seedDelivery();
  await db.setting.upsert({ where: { key: "sameDayCutoff" }, update: {}, create: { key: "sameDayCutoff", value: "14:00" } });
  await db.setting.upsert({ where: { key: "sellerStateCode" }, update: {}, create: { key: "sellerStateCode", value: "07" } });
  if (process.env.NODE_ENV !== "production") {
    // Demo stock so checkout can be tested locally. Real stock is managed in Admin → Products.
    await db.productVariant.updateMany({ where: { stock: 0 }, data: { stock: 200 } });
  }
  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
