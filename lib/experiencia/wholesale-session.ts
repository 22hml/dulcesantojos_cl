import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "da_wholesale_session";

function secret(): string {
  return (
    process.env.WHOLESALE_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "ejemplo-dev-only"
  );
}

export function signWholesaleSession(accountId: number): string {
  const payload = `${accountId}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyWholesaleSession(token: string): number | null {
  const [id, sig] = token.split(".");
  if (!id || !sig) return null;
  const expected = createHmac("sha256", secret()).update(id).digest("hex");
  try {
    if (
      sig.length !== expected.length ||
      !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return null;
    }
  } catch {
    return null;
  }
  const n = Number(id);
  return Number.isFinite(n) ? n : null;
}

export async function getWholesaleAccountIdFromCookie(): Promise<number | null> {
  const c = cookies().get(COOKIE)?.value;
  if (!c) return null;
  return verifyWholesaleSession(c);
}

export function wholesaleSessionCookieHeader(accountId: number): string {
  const token = signWholesaleSession(accountId);
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 14}`;
}