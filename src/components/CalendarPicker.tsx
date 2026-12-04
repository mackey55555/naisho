"use client";

import { useMemo, useState } from "react";
import { candidateLabel } from "@/lib/format";
import { ChevronIcon } from "./icons";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

type Props = {
  /** いまテキストエリアに入っている候補（選択済みの表示に使う） */
  selected: string[];
  onToggle: (label: string) => void;
};

/**
 * 候補日の入力補助。日付をタップすると「12/18（金）」の形で末尾に1行足す。
 * もう一度タップすると、その行を取り除く。
 */
export function CalendarPicker({ selected, onToggle }: Props) {
  const today = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);
  const [cursor, setCursor] = useState(() => ({ y: today.getFullYear(), m: today.getMonth() }));

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const list: (number | null)[] = Array(first.getDay()).fill(null);
    for (let d = 1; d <= days; d++) list.push(d);
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [cursor]);

  const selectedSet = new Set(selected);
  const isCurrentMonth = cursor.y === today.getFullYear() && cursor.m === today.getMonth();
  const move = (delta: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  return (
    <div className="rounded-xl border border-line bg-surface px-3 pt-2 pb-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={isCurrentMonth}
          aria-label="前の月"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-sub disabled:cursor-default disabled:opacity-30"
        >
          <ChevronIcon className="rotate-180" />
        </button>
        <p className="date m-0 text-[15px]" aria-live="polite">
          {cursor.y}年{cursor.m + 1}月
        </p>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="次の月"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-sub"
        >
          <ChevronIcon />
        </button>
      </div>
      <div className="grid grid-cols-7 justify-items-center" role="group" aria-label={`${cursor.y}年${cursor.m + 1}月の日付`}>
        {WEEK.map((w) => (
          <span key={w} className="flex h-7 items-center text-[11px] text-ink-muted" aria-hidden="true">
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} className="h-11 w-11" />;
          const label = candidateLabel(cursor.y, cursor.m + 1, d);
          const past = new Date(cursor.y, cursor.m, d) < today;
          const on = selectedSet.has(label);
          return (
            <button
              key={d}
              type="button"
              disabled={past}
              aria-pressed={on}
              aria-label={`${cursor.m + 1}月${d}日（${WEEK[(i % 7)]}）`}
              onClick={() => onToggle(label)}
              className={[
                "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[15px] transition-colors",
                on ? "bg-ink text-bg" : "text-ink",
                past ? "cursor-default text-ink-muted opacity-50" : "",
              ].join(" ")}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
