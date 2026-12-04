import "server-only";
import { cache } from "react";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { answers, candidates, events, responses } from "@/db/schema";
import { SLUG_RE, TOKEN_RE, hashToken, hashesMatch } from "@/lib/tokens";
import type { AnswerValue } from "@/lib/format";

/*
 * 参加者向けのデータ取得。
 * ここには「他人の回答・回答人数・集計」を読むクエリを置かない。
 * 返すのはイベントの公開情報と、editToken で本人と確認できた回答だけ。
 */

export type PublicEvent = {
  id: string; // サーバー内部でのみ使う。クライアントには渡さない
  slug: string;
  title: string;
  memo: string | null;
  deadlineAt: Date | null;
  closedAt: Date | null;
  candidates: { id: string; label: string }[];
};

export type OwnResponse = {
  id: string;
  name: string;
  comment: string | null;
  answers: Record<string, AnswerValue>; // candidateId -> 値。後から追加された候補はキーなし（未回答）
};

export const getPublicEvent = cache(async function getPublicEvent(slug: string): Promise<PublicEvent | null> {
  if (!SLUG_RE.test(slug)) return null;
  const [ev] = await db
    .select({
      id: events.id,
      slug: events.slug,
      title: events.title,
      memo: events.memo,
      deadlineAt: events.deadlineAt,
      closedAt: events.closedAt,
    })
    .from(events)
    .where(eq(events.slug, slug))
    .limit(1);
  if (!ev) return null;
  const cands = await db
    .select({ id: candidates.id, label: candidates.label })
    .from(candidates)
    .where(eq(candidates.eventId, ev.id))
    .orderBy(asc(candidates.sortOrder), asc(candidates.id));
  return { ...ev, candidates: cands };
});

export function isAccepting(ev: { deadlineAt: Date | null; closedAt: Date | null }, now = new Date()) {
  if (ev.closedAt) return false;
  if (ev.deadlineAt && ev.deadlineAt.getTime() <= now.getTime()) return false;
  return true;
}

/** editToken で本人の回答を1件だけ取得する */
export async function getOwnResponse(eventId: string, editToken: string | undefined | null): Promise<OwnResponse | null> {
  if (!editToken || !TOKEN_RE.test(editToken)) return null;
  const hash = hashToken(editToken);
  const [r] = await db
    .select({
      id: responses.id,
      name: responses.name,
      comment: responses.comment,
      editTokenHash: responses.editTokenHash,
    })
    .from(responses)
    .where(and(eq(responses.eventId, eventId), eq(responses.editTokenHash, hash)))
    .limit(1);
  if (!r || !hashesMatch(r.editTokenHash, hash)) return null;
  const rows = await db
    .select({ candidateId: answers.candidateId, value: answers.value })
    .from(answers)
    .where(eq(answers.responseId, r.id));
  const map: Record<string, AnswerValue> = {};
  for (const a of rows) map[a.candidateId] = a.value as AnswerValue;
  return { id: r.id, name: r.name, comment: r.comment, answers: map };
}
