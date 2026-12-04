"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/db";
import { candidates, events } from "@/db/schema";
import { HONEYPOT_FIELD } from "@/lib/honeypot";
import { RATE_LIMITED_MESSAGE, isRateLimited } from "@/lib/ratelimit";
import { hashToken, newSlug, newToken } from "@/lib/tokens";
import {
  candidateLinesSchema,
  deadlineSchema,
  firstError,
  formString,
  memoSchema,
  splitCandidateLines,
  titleSchema,
} from "@/lib/validation";

export type CreateState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "created"; slug: string; title: string; adminToken: string };

const schema = z.object({
  title: titleSchema,
  candidates: z
    .string()
    .transform(splitCandidateLines)
    .pipe(candidateLinesSchema())
    .refine((l) => l.length >= 1, "候補日を1つ以上入れてください"),
  memo: memoSchema,
  deadline: deadlineSchema.refine((d) => d === null || d.getTime() > Date.now(), "締切は今より後の日時にしてください"),
});

export async function createEvent(_prev: CreateState, formData: FormData): Promise<CreateState> {
  if (await isRateLimited("create")) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = schema.safeParse({
    title: formString(formData.get("title")),
    candidates: formString(formData.get("candidates")),
    memo: formString(formData.get("memo")),
    deadline: formString(formData.get("deadline")),
  });
  if (!parsed.success) return { status: "error", message: firstError(parsed.error) };
  const { title, memo, deadline } = parsed.data;

  const eventId = randomUUID();
  const slug = newSlug();
  const adminToken = newToken();

  // おとり欄に入力があればボットとみなす。成功したように見せて、何も保存しない
  if (formString(formData.get(HONEYPOT_FIELD))) {
    return { status: "created", slug, title, adminToken };
  }

  try {
    await db.batch([
      db.insert(events).values({
        id: eventId,
        slug,
        title,
        memo,
        adminTokenHash: hashToken(adminToken),
        deadlineAt: deadline,
      }),
      db.insert(candidates).values(
        parsed.data.candidates.map((label, i) => ({ eventId, label, sortOrder: i })),
      ),
    ]);
  } catch (e) {
    console.error("createEvent failed", e);
    return { status: "error", message: "保存できませんでした。時間をおいてもう一度お試しください" };
  }

  // 生の adminToken はこの戻り値でだけ返す（URLやDBには残さない）
  return { status: "created", slug, title, adminToken };
}
