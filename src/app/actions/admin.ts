"use server";

import { and, eq, max, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { candidates, events, responses } from "@/db/schema";
import { verifyAdmin } from "@/lib/data/admin";
import { RATE_LIMITED_MESSAGE, isRateLimited } from "@/lib/ratelimit";
import {
  candidateLinesSchema,
  deadlineSchema,
  firstError,
  formString,
  memoSchema,
  splitCandidateLines,
  titleSchema,
} from "@/lib/validation";

/*
 * 幹事のアクション。すべて最初に adminToken を照合し、
 * 操作対象（候補・回答）がそのイベントのものかをDB側の条件でも確かめる。
 */

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string };
export type AdminFormState = { status: "idle" } | { status: "ok"; message: string } | { status: "error"; message: string };

const NOT_ALLOWED = "このURLでは操作できません";
const uuid = z.uuid();

export async function setAccepting(adminToken: string, accepting: boolean): Promise<AdminResult> {
  if (await isRateLimited("admin")) return { ok: false, message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { ok: false, message: NOT_ALLOWED };
  if (accepting) {
    // 再開するときは、過ぎた締切も外す（外さないと再開しても受け付けられないため）
    const clearDeadline = ev.deadlineAt !== null && ev.deadlineAt.getTime() <= Date.now();
    await db
      .update(events)
      .set(clearDeadline ? { closedAt: null, deadlineAt: null } : { closedAt: null })
      .where(eq(events.id, ev.id));
  } else {
    await db.update(events).set({ closedAt: new Date() }).where(eq(events.id, ev.id));
  }
  refresh();
  return { ok: true };
}

const settingsSchema = z.object({ title: titleSchema, memo: memoSchema, deadline: deadlineSchema });

export async function updateSettings(adminToken: string, _prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (await isRateLimited("admin")) return { status: "error", message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { status: "error", message: NOT_ALLOWED };
  const parsed = settingsSchema.safeParse({
    title: formString(formData.get("title")),
    memo: formString(formData.get("memo")),
    deadline: formString(formData.get("deadline")),
  });
  if (!parsed.success) return { status: "error", message: firstError(parsed.error) };
  await db
    .update(events)
    .set({ title: parsed.data.title, memo: parsed.data.memo, deadlineAt: parsed.data.deadline })
    .where(eq(events.id, ev.id));
  refresh();
  return { status: "ok", message: "保存しました" };
}

export async function addCandidates(adminToken: string, _prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (await isRateLimited("admin")) return { status: "error", message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { status: "error", message: NOT_ALLOWED };
  const existing = await db
    .select({ label: candidates.label })
    .from(candidates)
    .where(eq(candidates.eventId, ev.id));
  const lines = splitCandidateLines(formString(formData.get("candidates")));
  if (lines.length === 0) return { status: "error", message: "追加する候補日を入れてください" };
  const parsed = candidateLinesSchema(existing.map((e) => e.label)).safeParse(lines);
  if (!parsed.success) return { status: "error", message: firstError(parsed.error) };
  const [{ m }] = await db
    .select({ m: max(candidates.sortOrder) })
    .from(candidates)
    .where(eq(candidates.eventId, ev.id));
  const start = (m ?? -1) + 1;
  await db
    .insert(candidates)
    .values(parsed.data.map((label, i) => ({ eventId: ev.id, label, sortOrder: start + i })));
  refresh();
  return { status: "ok", message: `${parsed.data.length}件追加しました` };
}

export async function deleteCandidate(adminToken: string, candidateId: string): Promise<AdminResult> {
  if (await isRateLimited("admin")) return { ok: false, message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { ok: false, message: NOT_ALLOWED };
  if (!uuid.safeParse(candidateId).success) return { ok: false, message: "候補日が見つかりません" };
  const all = await db.select({ id: candidates.id }).from(candidates).where(eq(candidates.eventId, ev.id));
  if (!all.some((c) => c.id === candidateId)) return { ok: false, message: "候補日が見つかりません" };
  if (all.length <= 1) return { ok: false, message: "候補日は1つ以上必要です" };
  // answers は外部キーの cascade で一緒に消える
  await db.delete(candidates).where(and(eq(candidates.id, candidateId), eq(candidates.eventId, ev.id)));
  refresh();
  return { ok: true };
}

export async function deleteResponse(adminToken: string, responseId: string): Promise<AdminResult> {
  if (await isRateLimited("admin")) return { ok: false, message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { ok: false, message: NOT_ALLOWED };
  if (!uuid.safeParse(responseId).success) return { ok: false, message: "回答が見つかりません" };
  await db.batch([
    db.delete(responses).where(and(eq(responses.id, responseId), eq(responses.eventId, ev.id))),
    // 回答の削除も「最後の動き」として自動削除の起点を更新する
    db.update(events).set({ lastActivityAt: sql`now()` }).where(eq(events.id, ev.id)),
  ]);
  refresh();
  return { ok: true };
}

export async function deleteEvent(adminToken: string, confirmTitle: string): Promise<AdminResult> {
  if (await isRateLimited("admin")) return { ok: false, message: RATE_LIMITED_MESSAGE };
  const ev = await verifyAdmin(adminToken);
  if (!ev) return { ok: false, message: NOT_ALLOWED };
  if (typeof confirmTitle !== "string" || confirmTitle.trim() !== ev.title) {
    return { ok: false, message: "イベント名が一致しません" };
  }
  await db.delete(events).where(eq(events.id, ev.id));
  redirect("/?deleted=1");
}
