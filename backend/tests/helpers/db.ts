import "dotenv/config";
import { db } from "../../services/db.js";

/**
 * Truncates every application table (all Prisma models mapped via @@map),
 * so each test file starts from a clean, empty database.
 */
export async function resetDb() {
  const tables = await db.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;

  const names = tables
    .map((t) => `"${t.tablename}"`)
    .filter((name) => name !== `"_prisma_migrations"`);

  if (names.length === 0) return;

  await db.$executeRawUnsafe(
    `TRUNCATE TABLE ${names.join(", ")} RESTART IDENTITY CASCADE`,
  );
}
