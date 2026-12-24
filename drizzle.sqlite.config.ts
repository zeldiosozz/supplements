import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/server/db/sqlite-schema.ts",
  out: "./drizzle-sqlite",
  dialect: "sqlite",
});
