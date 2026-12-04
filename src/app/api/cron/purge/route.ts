import { createHash, timingSafeEqual } from "node:crypto";
import { purgeExpired } from "@/lib/purge";

/*
 * Vercel Cron から1日1回呼ばれる（vercel.json）。
 * Vercel は環境変数 CRON_SECRET があると「Authorization: Bearer <CRON_SECRET>」を付けて呼ぶ。
 * CRON_SECRET が未設定なら、誰からの呼び出しも受け付けない。
 */

export const dynamic = "force-dynamic";

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  // 長さの違いで比較時間が変わらないよう、ハッシュにしてから比べる
  const a = createHash("sha256").update(header).digest();
  const b = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await purgeExpired();
  console.log("purge", result);
  return Response.json({ ok: true, deleted: result });
}
