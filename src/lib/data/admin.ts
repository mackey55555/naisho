import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { answers, candidates, events, responses } from "@/db/schema";
import { TOKEN_RE, hashToken, hashesMatch } from "@/lib/tokens";
import type { AnswerValue } from "@/lib/format";

/*
 * 幹事向けのデータ取得。adminToken のハッシュが一致したときだけ使う。
 * 参加者向けのページ・アクションからは import しない。
 */

export type AdminEventRow = {
  id: string;
  slug: string;
  title: string;
  memo: string | null;
  deadlineAt: Date | null;
  closedAt: Date | null;
};

/** adminToken を照合してイベントを返す。一致しなければ null */
export async function verifyAdmin(adminToken: string): Promise<AdminEventRow | null> {
  if (typeof adminToken !== "string" || !TOKEN_RE.test(adminToken)) return null;
  const hash = hashToken(adminToken);
  const [ev] = await db
    .select({
      id: events.id,
      slug: events.slug,
      title: events.title,
      memo: events.memo,
      deadlineAt: events.deadlineAt,
      closedAt: events.closedAt,
      adminTokenHash: events.adminTokenHash,
    })
    .from(events)
    .where(eq(events.adminTokenHash, hash))
    .limit(1);
  if (!ev || !hashesMatch(ev.adminTokenHash, hash)) return null;
  const { adminTokenHash: _omit, ...rest } = ev;
  void _omit;
  return rest;
}

export type AdminData = {
  event: AdminEventRow;
  candidates: { id: string; label: string; sortOrder: number }[];
  responses: {
    id: string;
    name: string;
    comment: string | null;
    createdAt: Date;
    answers: Record<string, AnswerValue>;
  }[];
  answerRows: { candidateId: string; value: number }[];
};

export async function getAdminData(adminToken: string): Promise<AdminData | null> {
  const event = await verifyAdmin(adminToken);
  if (!event) return null;
  const [cands, resps, ans] = await Promise.all([
    db
      .select({ id: candidates.id, label: candidates.label, sortOrder: candidates.sortOrder })
      .from(candidates)
      .where(eq(candidates.eventId, event.id))
      .orderBy(asc(candidates.sortOrder), asc(candidates.id)),
    db
      .select({ id: responses.id, name: responses.name, comment: responses.comment, createdAt: responses.createdAt })
      .from(responses)
      .where(eq(responses.eventId, event.id))
      .orderBy(asc(responses.createdAt), asc(responses.id)),
    db
      .select({ responseId: answers.responseId, candidateId: answers.candidateId, value: answers.value })
      .from(answers)
      .innerJoin(responses, eq(answers.responseId, responses.id))
      .where(eq(responses.eventId, event.id)),
  ]);
  const byResponse = new Map<string, Record<string, AnswerValue>>();
  for (const a of ans) {
    const m = byResponse.get(a.responseId) ?? {};
    m[a.candidateId] = a.value as AnswerValue;
    byResponse.set(a.responseId, m);
  }
  return {
    event,
    candidates: cands,
    responses: resps.map((r) => ({ ...r, answers: byResponse.get(r.id) ?? {} })),
    answerRows: ans.map((a) => ({ candidateId: a.candidateId, value: a.value })),
  };
}
