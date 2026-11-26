/**
 * Give a user a back-office role. Creates the user if they haven't signed in yet.
 * Run: npx tsx scripts/make-admin.ts someone@example.com [ADMIN|STAFF|SEO|DELIVERY]
 * The person then signs in at /login with that email (sign-in link) and opens /admin.
 */
import { PrismaClient, type Role } from "@prisma/client";

const db = new PrismaClient();
const ROLES: Role[] = ["ADMIN", "STAFF", "SEO", "DELIVERY"];

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const role = (process.argv[3]?.toUpperCase() ?? "ADMIN") as Role;
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Usage: npx tsx scripts/make-admin.ts <email> [ADMIN|STAFF|SEO|DELIVERY]");
  if (!ROLES.includes(role)) throw new Error(`Role must be one of ${ROLES.join(", ")}`);

  const user = await db.user.upsert({
    where: { email },
    update: { role },
    create: { email, role, emailVerified: null },
  });
  console.log(`${user.email} is now ${user.role}. Sign in at /login with this email, then open /admin.`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
