"use client";

import { useActionState, useEffect, useState } from "react";
import { createEvent, type CreateState } from "@/app/actions/create";
import { CalendarPicker } from "@/components/CalendarPicker";
import { CalendarIcon } from "@/components/icons";
import { HONEYPOT_FIELD } from "@/lib/honeypot";
import { DEFAULT_RULE, LIMITS, splitCandidateLines } from "@/lib/validation";
import { CreatedView } from "./CreatedView";

export function CreateEventForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createEvent, { status: "idle" });
  const [title, setTitle] = useState("");
  const [cands, setCands] = useState("");
  const [memo, setMemo] = useState(DEFAULT_RULE);
  const [deadline, setDeadline] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(true);

  // 作成できたら URL だけ /created/[slug] にする（adminToken はURLに入れない）
  useEffect(() => {
    if (state.status === "created") {
      window.history.replaceState(null, "", `/created/${state.slug}`);
      window.scrollTo({ top: 0 });
    }
  }, [state]);

  if (state.status === "created") {
    return <CreatedView slug={state.slug} title={state.title} adminToken={state.adminToken} />;
  }

  const lines = splitCandidateLines(cands);
  const toggleDate = (label: string) => {
    setCands((prev) => {
      const cur = splitCandidateLines(prev);
      if (cur.includes(label)) return cur.filter((l) => l !== label).join("\n");
      return [...cur, label].join("\n");
    });
  };
  const canSubmit = title.trim().length > 0 && lines.length > 0 && !pending;

  return (
    <form action={action} className="flex flex-col gap-7" noValidate>
      {/* ボット対策のおとり欄。画面外に置き、支援技術からも隠し、Tab でも止まらない */}
      <div aria-hidden="true" className="pointer-events-none fixed top-0 -left-[10000px] h-px w-px overflow-hidden">
        <label>
          この欄は空のままにしてください
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <div className="field">
        <label htmlFor="title" className="field-label">
          イベント名
        </label>
        <input
          id="title"
          name="title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={LIMITS.title}
          placeholder="忘年会 2026"
          autoComplete="off"
          required
        />
      </div>

      <div className="field">
        <div className="flex items-end justify-between">
          <label htmlFor="candidates" className="field-label">
            候補日 <span className="text-ink-muted">1行に1つ</span>
          </label>
          <button
            type="button"
            onClick={() => setCalendarOpen((v) => !v)}
            aria-expanded={calendarOpen}
            aria-controls="calendar"
            className="-my-2 flex min-h-11 cursor-pointer items-center gap-1.5 px-1 text-[13px] text-ink-sub"
          >
            <CalendarIcon size={16} />
            {calendarOpen ? "カレンダーを閉じる" : "カレンダーから入れる"}
          </button>
        </div>
        {calendarOpen && (
          <div id="calendar">
            <CalendarPicker selected={lines} onToggle={toggleDate} />
          </div>
        )}
        <textarea
          id="candidates"
          name="candidates"
          className="textarea"
          rows={Math.max(4, Math.min(lines.length + 1, 10))}
          value={cands}
          onChange={(e) => setCands(e.target.value)}
          placeholder={"12/17（木）\n12/18（金）19:00〜\n12/19（土）"}
          required
        />
        <p className="field-note">
          時刻も書けます（例：12/18（金）19:00〜）。最大{LIMITS.candidatesMax}件
          {lines.length > 0 && <>　いま{lines.length}件</>}
        </p>
      </div>

      <div className="field">
        <label htmlFor="memo" className="field-label">
          決め方のルール <span className="text-ink-muted">任意</span>
        </label>
        <textarea
          id="memo"
          name="memo"
          className="textarea"
          rows={2}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          maxLength={LIMITS.memo}
        />
        <p className="field-note">先に書いておくと「誰かを優先した」と思われません</p>
      </div>

      <div className="field">
        <label htmlFor="deadline" className="field-label">
          締切 <span className="text-ink-muted">任意</span>
        </label>
        <input
          id="deadline"
          name="deadline"
          type="datetime-local"
          className="input"
          value={deadline}
          onFocus={(e) => {
            // 過去の日時を選びにくくする（最終的なチェックはサーバー側）
            const d = new Date();
            d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
            e.currentTarget.min = d.toISOString().slice(0, 16);
          }}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <p className="field-note">締切を過ぎると回答できなくなります（日本時間）</p>
      </div>

      {state.status === "error" && (
        <p role="alert" className="alert">
          {state.message}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
        {pending ? "つくっています…" : "封筒をつくる"}
      </button>
    </form>
  );
}
