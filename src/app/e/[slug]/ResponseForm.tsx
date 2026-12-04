"use client";

import { useActionState, useState } from "react";
import { submitResponse, type RespondState } from "@/app/actions/respond";
import { LIMITS } from "@/lib/validation";
import { MARKS, type AnswerValue } from "@/lib/format";

type Props = {
  slug: string;
  candidates: { id: string; label: string }[];
  initial: { name: string; comment: string | null; answers: Record<string, AnswerValue> } | null;
  /** 編集用URLから開いたときだけ渡す */
  editToken?: string;
};

const ORDER: AnswerValue[] = [2, 1, 0];

export function ResponseForm({ slug, candidates, initial, editToken }: Props) {
  const [state, action, pending] = useActionState<RespondState, FormData>(
    submitResponse.bind(null, slug),
    { status: "idle" },
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [answers, setAnswers] = useState<Record<string, AnswerValue | undefined>>(() => {
    // 後から追加された候補は未選択のまま出す
    const a: Record<string, AnswerValue | undefined> = {};
    for (const c of candidates) a[c.id] = initial?.answers[c.id];
    return a;
  });

  const missing = candidates.filter((c) => answers[c.id] === undefined).length;
  const canSubmit = name.trim().length > 0 && missing === 0 && !pending;

  return (
    <form action={action} className="flex flex-col gap-7">
      {editToken && <input type="hidden" name="editToken" value={editToken} />}

      <div className="field">
        <label htmlFor="name" className="field-label">
          お名前
        </label>
        <input
          id="name"
          name="name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={LIMITS.name}
          placeholder="幹事にだけ見えます"
          autoComplete="nickname"
          required
        />
      </div>

      <fieldset className="m-0 flex flex-col border-0 p-0">
        <legend className="field-label mb-1 p-0">ご都合</legend>
        {candidates.map((c) => (
          <div
            key={c.id}
            role="radiogroup"
            aria-label={c.label}
            className="flex items-center justify-between gap-3 border-b border-line py-3.5"
          >
            <span className="date min-w-0 text-[17px] leading-[1.5] break-words">{c.label}</span>
            <div className="flex shrink-0 gap-2">
              {ORDER.map((v) => (
                <label key={v} className="mark" data-v={v}>
                  <input
                    type="radio"
                    name={`a_${c.id}`}
                    value={v}
                    checked={answers[c.id] === v}
                    onChange={() => setAnswers((p) => ({ ...p, [c.id]: v }))}
                    aria-label={`${c.label} ${MARKS[v].word}`}
                  />
                  <span aria-hidden="true">{MARKS[v].mark}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        <p className="field-note mt-2">○ 行ける　△ たぶん　× 無理</p>
      </fieldset>

      <div className="field">
        <label htmlFor="comment" className="field-label">
          ひとこと <span className="text-ink-muted">任意</span>
        </label>
        <textarea
          id="comment"
          name="comment"
          className="textarea"
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={LIMITS.comment}
          placeholder="遅れて参加になるかも、など"
        />
      </div>

      {state.status === "error" && (
        <p role="alert" className="alert">
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          {pending ? "封をしています…" : initial ? "封をし直して送る" : "封をして送る"}
        </button>
        <p className="m-0 text-center text-[11px] text-ink-muted" aria-live="polite">
          {missing > 0 && name.trim()
            ? `あと${missing}つの候補日に ○ △ × を付けてください`
            : "送ったあとも、このブラウザから直せます"}
        </p>
      </div>
    </form>
  );
}
