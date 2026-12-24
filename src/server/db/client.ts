import "server-only";

import { openDatabase } from "./database";
export { DatabaseNotConfiguredError } from "./database";

declare global {
  var ifitDatabase: Promise<Awaited<ReturnType<typeof openDatabase>>> | undefined;
}

export async function getDatabase() {
  if (!globalThis.ifitDatabase) {
    globalThis.ifitDatabase = openDatabase().catch((error: unknown) => {
      globalThis.ifitDatabase = undefined;
      throw error;
    });
  }
  return (await globalThis.ifitDatabase).database;
}
