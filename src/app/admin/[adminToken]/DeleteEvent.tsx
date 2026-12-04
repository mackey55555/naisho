"use client";

import { useState, useTransition } from "react";
import { deleteEvent } from "@/app/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";

/** イベントの削除。イベント名を入力させて確認する */
export function DeleteEvent({ adminToken, title }: { adminToken: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTyped("");
          setError(null);
          setOpen(true);
        }}
        className="flex min-h-14 cursor-pointer items-center text-left text-[14px] text-ink-sub"
      >
        このイベントを削除する
      </button>
      <ConfirmDialog
        open={open}
        title="イベントを削除しますか"
        confirmLabel="削除する"
        pending={pending}
        confirmDisabled={typed.trim() !== title}
        error={error}
        onClose={() => setOpen(false)}
        onConfirm={() =>
          start(async () => {
            const res = await deleteEvent(adminToken, typed);
            // 成功するとトップへ移動する。失敗したときだけここに戻る
            if (res && !res.ok) setError(res.message);
          })
        }
      >
        <p className="m-0">
          届いた回答もすべて消えます。元に戻せません。確認のため、イベント名「<span className="text-ink">{title}</span>」を入力してください。
        </p>
        <label className="mt-4 flex flex-col gap-2">
          <span className="sr-only">イベント名</span>
          <input
            className="input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            placeholder={title}
          />
        </label>
      </ConfirmDialog>
    </>
  );
}
