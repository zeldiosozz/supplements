import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv();

async function migrateDatabase() {
  const { databaseProvider } = await import("../src/server/db/provider");
  if (databaseProvider() === "sqlite") {
    const { openSqliteDatabase } = await import("../src/server/db/sqlite-client");
    const { close } = await openSqliteDatabase();
    close();
  } else {
    const { Pool } = await import("pg");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for PostgreSQL.");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
      await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
    } finally {
      await pool.end();
    }
  }
  console.log("Database migrations complete.");
}

migrateDatabase().catch((error: unknown) => {
  console.error("Database migration failed.", error);
  process.exitCode = 1;
});
