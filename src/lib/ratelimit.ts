import "server-only";
import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

/*
 * 外部サービスを使わないレート制限（固定ウィンドウ）。
 * カウンターは Neon の rate_limits に置き、IP アドレスは sha256(IP + RATE_LIMIT_SALT) にしてから使う。
 * 生の IP アドレスは保存しない。古い行は /api/cron/purge が消す。
 */

export const RATE_LIMITED_MESSAGE = "短時間に操作が集中しています。少し時間をおいてお試しください";

export const RATE_LIMITS = {
  /** イベント作成：IP ごとに 1時間 10回 */
  create: { limit: 10, windowSec: 60 * 60 },
  /** 回答の送信・更新：IP × イベントごとに 10分 100回（職場の Wi-Fi など、同じ IP から大勢が答えても止まらないように） */
  respond: { limit: 100, windowSec: 10 * 60 },
  /** 幹事の操作：IP ごとに 10分 60回 */
  admin: { limit: 60, windowSec: 10 * 60 },
} as const;

type Kind = keyof typeof RATE_LIMITS;

let warned = false;

/** アクセス元 IP のハッシュ。x-forwarded-for の先頭（なければ x-real-ip） */
async function clientKey(): Promise<string | null> {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) {
    // ソルトなしで IP をハッシュすると総当たりで IP に戻せてしまうため、制限そのものを行わない
    if (!warned) console.error("RATE_LIMIT_SALT is not set; rate limiting is disabled");
    warned = true;
    return null;
  }
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
  return createHash("sha256").update(ip + salt).digest("hex");
}

/**
 * 1回分を数え、上限を超えていたら true を返す。
 * scope はイベント単位で数えるときのキー（slug）。
 */
export async function isRateLimited(kind: Kind, scope?: string): Promise<boolean> {
  const ipHash = await clientKey();
  if (!ipHash) return false;
  const { limit, windowSec } = RATE_LIMITS[kind];
  const key = scope ? `${kind}:${ipHash}:${scope.slice(0, 32)}` : `${kind}:${ipHash}`;
  const windowMs = windowSec * 1000;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  try {
    const [row] = await db
      .insert(rateLimits)
      .values({ key, windowStart, count: 1 })
      .onConflictDoUpdate({
        target: [rateLimits.key, rateLimits.windowStart],
        set: { count: sql`${rateLimits.count} + 1` },
      })
      .returning({ count: rateLimits.count });
    return row.count > limit;
  } catch (e) {
    // カウンターの失敗で本来の操作まで止めない
    console.error("rate limit check failed", e);
    return false;
  }
}
