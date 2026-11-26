/**
 * Create or update a user with a password (and optionally a role).
 * Run: npx tsx scripts/set-password.ts <email> <password> [ADMIN|STAFF|SEO|DELIVERY|CUSTOMER]
 * Tip: wrap the password in single quotes in PowerShell, e.g. 'my@pass'.
 */
import { PrismaClient, type Role } from "@prisma/client";
import { hash } from "bcryptjs";

const db = new PrismaClient();
const ROLES: Role[] = ["ADMIN", "STAFF", "SEO", "DELIVERY", "CUSTOMER", "WHOLESALE"];

async function main() {
  const [rawEmail, password, rawRole] = process.argv.slice(2);
  const email = rawEmail?.trim().toLowerCase();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !password) {
    throw new Error("Usage: npx tsx scripts/set-password.ts <email> <password> [role]");
  }
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const role = rawRole ? (rawRole.toUpperCase() as Role) : undefined;
  if (role && !ROLES.includes(role)) throw new Error(`Role must be one of ${ROLES.join(", ")}`);

  const passwordHash = await hash(password, 12);
  const user = await db.user.upsert({
    where: { email },
    update: { passwordHash, ...(role ? { role } : {}) },
    create: { email, passwordHash, role: role ?? "CUSTOMER", emailVerified: new Date() },
  });
  console.log(`Password set for ${user.email} (role ${user.role}). Staff sign in at /admin-login.`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
