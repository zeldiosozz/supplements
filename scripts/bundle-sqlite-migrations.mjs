import { readFileSync, writeFileSync } from "node:fs";

const journal = JSON.parse(readFileSync("drizzle-sqlite/meta/_journal.json", "utf8"));
const migrations = journal.entries.map(({ tag }) => readFileSync(`drizzle-sqlite/${tag}.sql`, "utf8"));
writeFileSync(
  "src/server/db/sqlite-migrations.ts",
  `// Keep migrations append-only for existing local databases.\nexport const sqliteMigrations = ${JSON.stringify(migrations, null, 2)};\n`,
);
