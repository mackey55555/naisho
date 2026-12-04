"use client";

import { useActionState, useState, useTransition } from "react";
import { addCandidates, deleteCandidate, type AdminFormState } from "@/app/actions/admin";
import { CalendarPicker } from "@/components/CalendarPicker";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CalendarIcon, ChevronIcon, CloseIcon } from "@/components/icons";
import { LIMITS, splitCandidateLines } from "@/lib/validation";

type Props = {
  adminToken: string;
  candidates: { id: string; label: string; answered: number }[];
};

export function CandidateEditor({ adminToken, candidates }: Props) {
  const [text, setText] = useState("");
  const [state, action, pending] = useActionState<AdminFormState, FormData>(async (prev, formData) => {
    const res = await addCandidates(adminToken, prev, formData);
    if (res.status === "ok") setText(""); // 追加できたら入力欄を空にする
    return res;
  }, { status: "idle" });
  const [calendarOpen, setCalendarOpen] = useState(true);
  const [target, setTarget] = useState<{ id: string; label: string; answered: number } | null>(null);
  const [delError, setDelError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  const lines = splitCandidateLines(text);
  const existing = candidates.map((c) => c.label);
  const toggle = (label: string) =>
    setText((prev) => {
      const cur = splitCandidateLines(prev);
      return (cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label]).join("\n");
    });

  return (
    <details className="group border-b border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[14px] [&::-webkit-details-marker]:hidden">
        候補日を追加・削除する
        <ChevronIcon className="text-ink-sub transition-transform group-open:rotate-90" />
      </summary>
      <div className="flex flex-col gap-6 pt-1 pb-6">
        <ul className="m-0 flex list-none flex-col p-0">
          {candidates.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 border-b border-line py-1.5 last:border-b-0">
              <span className="date min-w-0 text-[16px] break-words">{c.label}</span>
              <span className="flex shrink-0 items-center gap-1">
                <span className="text-[11px] text-ink-muted">回答 {c.answered}</span>
                <button
                  type="button"
                  disabled={candidates.length <= 1}
                  onClick={() => {
                    setDelError(null);
                    setTarget(c);
                  }}
                  aria-label={`${c.label}を削除`}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-muted disabled:cursor-default disabled:opacity-40"
                >
                  <CloseIcon />
                </button>
              </span>
            </li>
          ))}
        </ul>

        <form action={action} className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <label htmlFor="add-cands" className="field-label">
              追加する候補日 <span className="text-ink-muted">1行に1つ</span>
            </label>
            <button
              type="button"
              onClick={() => setCalendarOpen((v) => !v)}
              aria-expanded={calendarOpen}
              className="-my-2 flex min-h-11 cursor-pointer items-center gap-1.5 px-1 text-[13px] text-ink-sub"
            >
              <CalendarIcon size={16} />
              {calendarOpen ? "閉じる" : "カレンダー"}
            </button>
          </div>
          {calendarOpen && <>
              <CalendarPicker selected={lines} fixed={existing} onToggle={toggle} />
              <p className="field-note -mt-1">枠線の日はすでに登録済みです。塗りつぶした日が追加されます。</p>
            </>}
          <textarea
            id="add-cands"
            name="candidates"
            className="textarea"
            rows={Math.max(2, lines.length + 1)}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="12/23（水）"
          />
          <p className="field-note">
            すでに回答した人には、追加した候補は「未回答」になります。最大{LIMITS.candidatesMax}件
          </p>
          {state.status !== "idle" && (
            <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "alert" : "notice"}>
              {state.message}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-sm" disabled={pending || lines.length === 0}>
            {pending ? "追加しています…" : "候補日を追加する"}
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={target !== null}
        title={`${target?.label ?? ""} を削除しますか`}
        confirmLabel="削除する"
        pending={deleting}
        error={delError}
        onClose={() => setTarget(null)}
        onConfirm={() =>
          startDelete(async () => {
            if (!target) return;
            const res = await deleteCandidate(adminToken, target.id);
            if (res.ok) setTarget(null);
            else setDelError(res.message);
          })
        }
      >
        {target && target.answered > 0
          ? `この候補への回答も消えます（${target.answered}人分）。元に戻せません。`
          : "まだこの候補への回答はありません。"}
      </ConfirmDialog>
    </details>
  );
}
