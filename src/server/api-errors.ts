import { DatabaseNotConfiguredError } from "@/server/db/client";

export function databaseErrorResponse(error: unknown, resource: string): Response {
  if (error instanceof DatabaseNotConfiguredError) {
    return Response.json({ error: "The database is not configured." }, { status: 503 });
  }

  console.error(`Failed to load ${resource}.`, error);
  return Response.json({ error: `${resource} is temporarily unavailable.` }, { status: 503 });
}
