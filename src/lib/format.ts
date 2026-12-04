// サーバーとクライアントの両方で使う表示用の関数。表示は日本時間に固定する。

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;
export const TIME_ZONE = "Asia/Tokyo";

/** カレンダーで選んだ日付の候補ラベル：12/18（金） */
export function candidateLabel(year: number, month: number, day: number): string {
  const w = new Date(year, month - 1, day).getDay();
  return `${month}/${day}（${WEEKDAYS[w]}）`;
}

function tokyoParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: get("hour").padStart(2, "0"),
    minute: get("minute").padStart(2, "0"),
    weekday: WEEKDAYS[wd] ?? "",
  };
}

/** 締切の表示：12/10（木）23:59。年が違うときは年も付ける */
export function formatDeadline(date: Date, now: Date = new Date()): string {
  const p = tokyoParts(date);
  const sameYear = tokyoParts(now).year === p.year;
  return `${sameYear ? "" : `${p.year}/`}${p.month}/${p.day}（${p.weekday}）${p.hour}:${p.minute}`;
}

/** <input type="datetime-local"> 用の値（日本時間） */
export function toDateTimeLocalValue(date: Date): string {
  const p = tokyoParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${p.hour}:${p.minute}`;
}

/** datetime-local の値を日本時間として解釈する */
export function parseDateTimeLocal(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const d = new Date(`${value}:00+09:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const MARKS = {
  2: { mark: "○", word: "行ける" },
  1: { mark: "△", word: "たぶん" },
  0: { mark: "×", word: "無理" },
} as const;

export type AnswerValue = 0 | 1 | 2;
