"use server";

import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { answers, events, responses } from "@/db/schema";
import { getOwnResponse, getPublicEvent, isAccepting } from "@/lib/data/participant";
import { RATE_LIMITED_MESSAGE, isRateLimited } from "@/lib/ratelimit";
import {
  RESPONSE_COOKIE_MAX_AGE,
  hashToken,
  newToken,
  responseCookieName,
} from "@/lib/tokens";
import { commentSchema, firstError, formString, nameSchema } from "@/lib/validation";

/*
 * 参加者のアクション。戻り値はエラー文だけにする（他人の回答・人数は返さない）。
 */

export type RespondState = { status: "idle" } | { status: "error"; message: string };

async function setResponseCookie(slug: string, editToken: string) {
  const jar = await cookies();
  jar.set(responseCookieName(slug), editToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/e/${slug}`,
    maxAge: RESPONSE_COOKIE_MAX_AGE,
  });
}

/** 自動削除の起点（締め切りのないイベント用）を今に更新する */
function touchEvent(eventId: string) {
  return db.update(events).set({ lastActivityAt: sql`now()` }).where(eq(events.id, eventId));
}

export async function submitResponse(slug: string, _prev: RespondState, formData: FormData): Promise<RespondState> {
  const ev = await getPublicEvent(slug);
  if (!ev) return { status: "error", message: "このイベントは見つかりません" };
  if (await isRateLimited("respond", ev.slug)) return { status: "error", message: RATE_LIMITED_MESSAGE };
  if (!isAccepting(ev)) return { status: "error", message: "回答を締め切りました" };

  const name = nameSchema.safeParse(formString(formData.get("name")));
  if (!name.success) return { status: "error", message: firstError(name.error) };
  const comment = commentSchema.safeParse(formString(formData.get("comment")));
  if (!comment.success) return { status: "error", message: firstError(comment.error) };

  // 全候補の回答がそろっているかをサーバー側でも確かめる
  const values: { candidateId: string; value: number }[] = [];
  for (const c of ev.candidates) {
    const v = formString(formData.get(`a_${c.id}`));
    if (v !== "0" && v !== "1" && v !== "2") {
      return { status: "error", message: "すべての候補日に ○ △ × を付けてください" };
    }
    values.push({ candidateId: c.id, value: Number(v) });
  }
  if (values.length === 0) return { status: "error", message: "候補日がありません" };

  // 編集用URLから来たときはフォームのトークン、そうでなければ Cookie のトークン
  const formToken = formString(formData.get("editToken"));
  const jar = await cookies();
  const cookieToken = jar.get(responseCookieName(slug))?.value;
  const token = formToken || cookieToken;
  const existing = await getOwnResponse(ev.id, token);
  if (formToken && !existing) {
    return { status: "error", message: "編集用URLが正しくないか、回答が削除されています" };
  }

  try {
    if (existing && token) {
      await db.batch([
        db
          .update(responses)
          .set({ name: name.data, comment: comment.data, updatedAt: new Date() })
          .where(and(eq(responses.id, existing.id), eq(responses.eventId, ev.id))),
        db.delete(answers).where(eq(answers.responseId, existing.id)),
        db.insert(answers).values(values.map((v) => ({ ...v, responseId: existing.id }))),
        touchEvent(ev.id),
      ]);
      await setResponseCookie(slug, token);
    } else {
      const responseId = randomUUID();
      const editToken = newToken();
      await db.batch([
        db.insert(responses).values({
          id: responseId,
          eventId: ev.id,
          name: name.data,
          comment: comment.data,
          editTokenHash: hashToken(editToken),
        }),
        db.insert(answers).values(values.map((v) => ({ ...v, responseId }))),
        touchEvent(ev.id),
      ]);
      await setResponseCookie(slug, editToken);
    }
  } catch (e) {
    console.error("submitResponse failed", e);
    return { status: "error", message: "送れませんでした。時間をおいてもう一度お試しください" };
  }

  redirect(`/e/${slug}/sealed`);
}

/** 編集用URLを開いたときに、そのブラウザの Cookie を付け直す */
export async function adoptEditToken(slug: string, editToken: string): Promise<boolean> {
  const ev = await getPublicEvent(slug);
  if (!ev) return false;
  const own = await getOwnResponse(ev.id, editToken);
  if (!own) return false;
  const jar = await cookies();
  if (jar.get(responseCookieName(slug))?.value === editToken) return true;
  await setResponseCookie(slug, editToken);
  return true;
}
