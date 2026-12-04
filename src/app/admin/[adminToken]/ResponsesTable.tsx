"use client";

import { useState, useTransition } from "react";
import { deleteResponse } from "@/app/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ChevronIcon, CloseIcon } from "@/components/icons";
import { MARKS, type AnswerValue } from "@/lib/format";

type Props = {
  adminToken: string;
  candidates: { id: string; label: string }[];
  responses: { id: string; name: string; comment: string | null; answers: Record<string, AnswerValue> }[];
};

/** 全員の回答（出欠表）。初期状態で開いておく（閉じることもできる） */
export function ResponsesTable({ adminToken, candidates, responses }: Props) {
  const [target, setTarget] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <details className="group" open>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[13px] text-ink-sub [&::-webkit-details-marker]:hidden">
        全員の回答（{responses.length}人）
        <ChevronIcon className="transition-transform group-open:rotate-90" />
      </summary>
      {responses.length === 0 ? (
        <p className="notice pt-2 pb-4">まだ回答はありません。</p>
      ) : (
        <div className="relative -mx-6 overflow-x-auto px-6 pt-2 pb-2 lg:mx-0 lg:px-0">
          <table className="w-max min-w-full border-collapse lg:w-full text-[13px]">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="sticky left-0 bg-bg py-2 pr-3 text-left font-normal text-ink-muted">
                  名前
                </th>
                {candidates.map((c) => (
                  <th key={c.id} scope="col" className="date px-2 py-2 text-center text-[12px] font-medium whitespace-nowrap">
                    {c.label}
                  </th>
                ))}
                <th scope="col" className="px-2 py-2 text-left font-normal text-ink-muted">
                  コメント
                </th>
                <th scope="col" className="w-11">
                  <span className="sr-only">削除</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {responses.map((r) => (
                <tr key={r.id} className="border-b border-line">
                  <th scope="row" className="sticky left-0 max-w-[8rem] truncate bg-bg py-2 pr-3 text-left font-normal">
                    {r.name}
                  </th>
                  {candidates.map((c) => {
                    const v = r.answers[c.id];
                    return (
                      <td key={c.id} className={`px-2 py-2 text-center ${v === 0 || v === undefined ? "text-ink-muted" : ""}`}>
                        {v === undefined ? (
                          <span aria-label="未回答">－</span>
                        ) : (
                          <span aria-label={MARKS[v].word}>{MARKS[v].mark}</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="max-w-[14rem] px-2 py-2 lg:max-w-none lg:min-w-[10rem] text-[12px] leading-[1.6] text-ink-sub">{r.comment}</td>
                  <td className="py-1 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setTarget({ id: r.id, name: r.name });
                      }}
                      aria-label={`${r.name}さんの回答を削除`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-muted"
                    >
                      <CloseIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={target !== null}
        title="この回答を削除しますか"
        confirmLabel="削除する"
        pending={pending}
        error={error}
        onClose={() => setTarget(null)}
        onConfirm={() =>
          start(async () => {
            if (!target) return;
            const res = await deleteResponse(adminToken, target.id);
            if (res.ok) setTarget(null);
            else setError(res.message);
          })
        }
      >
        「{target?.name}」さんの回答を削除します。元に戻せません。
      </ConfirmDialog>
    </details>
  );
}
