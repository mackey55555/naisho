"use client";

import { useActionState, useState } from "react";
import { updateSettings, type AdminFormState } from "@/app/actions/admin";
import { ChevronIcon } from "@/components/icons";
import { LIMITS } from "@/lib/validation";

type Props = { adminToken: string; title: string; memo: string; deadline: string };

export function SettingsEditor({ adminToken, title, memo, deadline }: Props) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    updateSettings.bind(null, adminToken),
    { status: "idle" },
  );
  const [t, setT] = useState(title);
  const [m, setM] = useState(memo);
  const [d, setD] = useState(deadline);

  return (
    <details className="group border-b border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[14px] [&::-webkit-details-marker]:hidden">
        イベント名・ルール・締切を変える
        <ChevronIcon className="text-ink-sub transition-transform group-open:rotate-90" />
      </summary>
      <form action={action} className="flex flex-col gap-5 pt-2 pb-6">
        <div className="field">
          <label htmlFor="s-title" className="field-label">
            イベント名
          </label>
          <input id="s-title" name="title" className="input" value={t} onChange={(e) => setT(e.target.value)} maxLength={LIMITS.title} required />
        </div>
        <div className="field">
          <label htmlFor="s-memo" className="field-label">
            決め方のルール <span className="text-ink-muted">任意</span>
          </label>
          <textarea id="s-memo" name="memo" className="textarea" rows={3} value={m} onChange={(e) => setM(e.target.value)} maxLength={LIMITS.memo} />
        </div>
        <div className="field">
          <label htmlFor="s-deadline" className="field-label">
            締切 <span className="text-ink-muted">任意・空にすると締切なし</span>
          </label>
          <input id="s-deadline" name="deadline" type="datetime-local" className="input" value={d} onChange={(e) => setD(e.target.value)} />
        </div>
        {state.status !== "idle" && (
          <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "alert" : "notice"}>
            {state.message}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending || t.trim() === ""}>
          {pending ? "保存しています…" : "保存する"}
        </button>
      </form>
    </details>
  );
}
