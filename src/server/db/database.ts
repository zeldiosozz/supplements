import { drizzle as postgresDrizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { databaseProvider } from "./provider";
import { openSqliteDatabase } from "./sqlite-client";
import * as schema from "./schema";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is required for PostgreSQL.");
    this.name = "DatabaseNotConfiguredError";
  }
}

export async function openDatabase() {
  if (databaseProvider() === "sqlite") {
    const { database, close } = await openSqliteDatabase();
    // The shared repositories use the common Drizzle query API. The SQLite
    // schema and driver supply SQLite SQL at runtime.
    return { database: database as unknown as NodePgDatabase<typeof schema>, close: async () => close() };
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();
  const pool = new Pool({ connectionString, max: 8, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 30_000 });
  return { database: postgresDrizzle(pool, { schema }), close: () => pool.end() };
}
