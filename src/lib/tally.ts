import type { AnswerValue } from "./format";

export type TallyRow = {
  candidateId: string;
  label: string;
  sortOrder: number;
  o: number;
  t: number;
  x: number;
};

/**
 * 候補日ごとに ○△× を数えて並べる。
 * 並び順：○の多い順 → △の多い順 → 候補の順番。
 * 回答が無い（後から追加された候補など）ものはどれにも数えない。
 */
export function tally(
  cands: { id: string; label: string; sortOrder: number }[],
  answerRows: { candidateId: string; value: number }[],
): TallyRow[] {
  const rows = new Map<string, TallyRow>(
    cands.map((c) => [c.id, { candidateId: c.id, label: c.label, sortOrder: c.sortOrder, o: 0, t: 0, x: 0 }]),
  );
  for (const a of answerRows) {
    const r = rows.get(a.candidateId);
    if (!r) continue;
    const v = a.value as AnswerValue;
    if (v === 2) r.o++;
    else if (v === 1) r.t++;
    else if (v === 0) r.x++;
  }
  return [...rows.values()].sort((a, b) => b.o - a.o || b.t - a.t || a.sortOrder - b.sortOrder);
}

export function announcementText(label: string, count: number): string {
  return `${label}に決定しました。\n参加できる人：${count}人`;
}
