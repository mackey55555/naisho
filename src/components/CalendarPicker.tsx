"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { candidateLabel } from "@/lib/format";
import { ChevronIcon } from "./icons";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

type Props = {
  /** いまテキストエリアに入っている候補（選択済みの表示に使う） */
  selected: string[];
  /** すでに登録済みの候補（枠線で示し、押せない） */
  fixed?: string[];
  onToggle: (label: string) => void;
};

/**
 * 候補日の入力補助。日付をタップすると「12/18（金）」の形で末尾に1行足す。
 * もう一度タップすると、その行を取り除く。
 */
const noop = () => () => {};
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

export function CalendarPicker(props: Props) {
  // 「今日」はブラウザの時刻で決める。サーバー（UTC）とずれて表示が食い違わないよう、
  // サーバーでは同じ高さの空枠だけを出し、ブラウザで本体を描く。
  const key = useSyncExternalStore(noop, todayKey, () => null);
  if (key === null) {
    return <div className="h-[358px] rounded-xl border border-line bg-surface" aria-hidden="true" />;
  }
  const [y, m, d] = key.split("-").map(Number);
  return <CalendarBody {...props} today={new Date(y, m, d)} />;
}

function CalendarBody({ selected, fixed = [], onToggle, today }: Props & { today: Date }) {
  const [cursor, setCursor] = useState(() => ({ y: today.getFullYear(), m: today.getMonth() }));

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const list: (number | null)[] = Array(first.getDay()).fill(null);
    for (let d = 1; d <= days; d++) list.push(d);
    // 月によって5行・6行と変わらないよう、常に6行（42マス）で描く
    while (list.length < 42) list.push(null);
    return list;
  }, [cursor]);

  const selectedSet = new Set(selected);
  const fixedSet = new Set(fixed);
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
          const registered = fixedSet.has(label);
          const on = !registered && selectedSet.has(label);
          return (
            <button
              key={d}
              type="button"
              disabled={past || registered}
              aria-pressed={on}
              aria-label={`${cursor.m + 1}月${d}日（${WEEK[(i % 7)]}）${registered ? "（登録済み）" : ""}`}
              title={registered ? "登録済み" : undefined}
              onClick={() => onToggle(label)}
              className={[
                "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[15px] transition-colors",
                on ? "bg-ink text-bg" : "text-ink",
                registered ? "cursor-default border border-ink-muted text-ink-sub" : "",
                past && !registered ? "cursor-default text-ink-muted opacity-50" : "",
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
