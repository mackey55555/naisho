"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { announcementText } from "@/lib/tally";

type Option = { id: string; label: string; o: number };

/** 告知用テキスト。日付と人数だけで、名前は入れない */
export function Announcement({ options }: { options: Option[] }) {
  const [id, setId] = useState(options[0]?.id);
  const picked = options.find((o) => o.id === id) ?? options[0];
  if (!picked) return null;
  const text = announcementText(picked.label, picked.o);

  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-line bg-surface p-5" aria-labelledby="announce-h">
      <h2 id="announce-h" className="field-label m-0 font-normal">
        告知用テキスト <span className="text-ink-muted">名前は入りません</span>
      </h2>
      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] text-ink-muted">決めた日</span>
        <select
          value={picked.id}
          onChange={(e) => setId(e.target.value)}
          className="input date h-12 cursor-pointer appearance-none bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233E4864' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          }}
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}（○ {o.o}）
            </option>
          ))}
        </select>
      </label>
      <p className="date m-0 text-[16px] leading-[1.9] whitespace-pre-line" aria-live="polite">
        {text}
      </p>
      <CopyButton
        text={text}
        label="コピーしてグループに貼る"
        doneLabel="コピーしました"
        className="btn btn-primary btn-sm"
      />
    </section>
  );
}
