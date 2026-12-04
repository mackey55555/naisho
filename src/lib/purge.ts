import "server-only";
import { and, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, rateLimits } from "@/db/schema";

/** 締め切り（なければ最後の回答）からこの日数たったイベントを消す */
export const RETENTION_DAYS = 90;
/** レート制限のカウンターはこの時間より古いものを消す（最長の窓より十分長く） */
const RATE_LIMIT_KEEP_HOURS = 24;

/**
 * 期限切れのイベントを削除する。候補・回答は外部キーの cascade で一緒に消える。
 * 古いレート制限のカウンターも消す。
 */
export async function purgeExpired() {
  const cutoff = sql`now() - make_interval(days => ${RETENTION_DAYS})`;
  const [deletedEvents, deletedRateLimits] = await db.batch([
    db
      .delete(events)
      .where(
        or(
          and(isNotNull(events.deadlineAt), lt(events.deadlineAt, cutoff)),
          and(isNull(events.deadlineAt), lt(events.lastActivityAt, cutoff)),
        ),
      )
      .returning({ id: events.id }),
    db
      .delete(rateLimits)
      .where(lt(rateLimits.windowStart, sql`now() - make_interval(hours => ${RATE_LIMIT_KEEP_HOURS})`))
      .returning({ key: rateLimits.key }),
  ]);
  return { events: deletedEvents.length, rateLimits: deletedRateLimits.length };
}
