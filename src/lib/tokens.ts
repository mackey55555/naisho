import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { nanoid } from "nanoid";

export const SLUG_RE = /^[A-Za-z0-9_-]{10}$/;
export const TOKEN_RE = /^[A-Za-z0-9_-]{24}$/;

export const newSlug = () => nanoid(10);
/** adminToken / editToken。生の値は作成時に一度だけ返し、DBにはハッシュだけを保存する */
export const newToken = () => nanoid(24);

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** 16進のハッシュ同士を定数時間で比較する */
export function hashesMatch(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (ba.length !== bb.length || ba.length === 0) return false;
  return timingSafeEqual(ba, bb);
}

export const responseCookieName = (slug: string) => `r_${slug}`;

export const RESPONSE_COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90日
