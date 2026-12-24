import "server-only";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ifit_cart_session";
const maxAgeSeconds = 60 * 60 * 24 * 30;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getCartSessionId(): Promise<string> {
  const cookieStore = await cookies();
  const existingId = cookieStore.get(cookieName)?.value;
  if (existingId && uuidPattern.test(existingId)) return existingId;

  const id = randomUUID();
  cookieStore.set(cookieName, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
  return id;
}
