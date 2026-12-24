import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sqliteMigrations } from "./sqlite-migrations";

export async function openSqliteDatabase() {
  const filename = process.env.SQLITE_PATH ?? "data/ifit.sqlite";
  if (filename !== ":memory:") mkdirSync(dirname(resolve(filename)), { recursive: true });
  const url = filename === ":memory:" ? "file::memory:" : pathToFileURL(resolve(filename)).href;
  const client = createClient({ url });

  try {
    // The write transaction also prevents concurrent processes from applying
    // the same migration twice.
    const transaction = await client.transaction("write");
    try {
      const result = await transaction.execute("PRAGMA user_version");
      const version = Number(result.rows[0]?.[0] ?? 0);
      if (version > sqliteMigrations.length) throw new Error("SQLite database is newer than this application.");
      for (let index = version; index < sqliteMigrations.length; index++) {
        for (const statement of sqliteMigrations[index].split("--> statement-breakpoint")) {
          if (statement.trim()) await transaction.execute(statement.trim());
        }
        await transaction.execute(`PRAGMA user_version = ${index + 1}`);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
    return { database: drizzle(client), close: () => client.close() };
  } catch (error) {
    client.close();
    throw error;
  }
}
