export function databaseProvider(): "sqlite" | "postgres" {
  const provider = process.env.DB_PROVIDER ?? "sqlite";
  if (provider !== "sqlite" && provider !== "postgres") {
    throw new Error("DB_PROVIDER must be sqlite or postgres.");
  }
  return provider;
}
