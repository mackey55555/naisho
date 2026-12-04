import { z } from "zod";
import { parseDateTimeLocal } from "./format";

export const LIMITS = {
  title: 100,
  candidate: 50,
  candidatesMax: 30,
  memo: 1000,
  name: 30,
  comment: 200,
} as const;

export const DEFAULT_RULE = "参加できる人が一番多い日に決めます。同数なら早い日にします。";

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

export const titleSchema = z
  .string()
  .trim()
  .min(1, "イベント名を入力してください")
  .max(LIMITS.title, `イベント名は${LIMITS.title}文字までです`);

export const memoSchema = z
  .string()
  .trim()
  .max(LIMITS.memo, `決め方のルールは${LIMITS.memo}文字までです`)
  .transform((v) => (v === "" ? null : v));

/** テキストエリア（1行1候補）を候補の配列にする。空行は無視 */
export function splitCandidateLines(text: string): string[] {
  return text
    .split(/\r\n|\r|\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

export function candidateLinesSchema(existing: string[] = []) {
  return z
    .array(z.string().max(LIMITS.candidate, `候補日は1行${LIMITS.candidate}文字までです`))
    .superRefine((lines, ctx) => {
      const seen = new Set(existing);
      for (const l of lines) {
        if (seen.has(l)) {
          ctx.addIssue({ code: "custom", message: `同じ候補日が2回入っています：${l}` });
          return;
        }
        seen.add(l);
      }
      if (existing.length + lines.length > LIMITS.candidatesMax) {
        ctx.addIssue({ code: "custom", message: `候補日は${LIMITS.candidatesMax}件までです` });
      }
    });
}

/** 締切。空なら null、形式が違えばエラー */
export const deadlineSchema = z.string().transform((v, ctx) => {
  if (v.trim() === "") return null;
  const d = parseDateTimeLocal(v.trim());
  if (!d) {
    ctx.addIssue({ code: "custom", message: "締切の日時が読み取れません" });
    return z.NEVER;
  }
  return d;
});

export const nameSchema = z
  .string()
  .trim()
  .min(1, "お名前を入力してください")
  .max(LIMITS.name, `お名前は${LIMITS.name}文字までです`);

export const commentSchema = z
  .string()
  .trim()
  .max(LIMITS.comment, `ひとことは${LIMITS.comment}文字までです`)
  .transform((v) => (v === "" ? null : v));

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "入力を確認してください";
}

export { str as formString };
