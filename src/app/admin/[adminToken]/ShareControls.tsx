"use client";

import { useState, useTransition } from "react";
import { setAccepting } from "@/app/actions/admin";
import { CopyButton } from "@/components/CopyButton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { lineShareUrl } from "@/lib/share";

type Props = { adminToken: string; accepting: boolean; title: string; participantUrl: string };

export function ShareControls({ adminToken, accepting, title, participantUrl }: Props) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (next: boolean) =>
    start(async () => {
      const res = await setAccepting(adminToken, next);
      if (res.ok) setConfirm(false);
      else setError(res.message);
    });

  return (
    <section className="flex flex-col gap-2.5" aria-label="受付と共有">
      <div className="flex gap-2.5">
        <button
          type="button"
          className="btn btn-secondary btn-sm flex-1"
          disabled={pending}
          onClick={() => {
            setError(null);
            if (accepting) setConfirm(true);
            else toggle(true);
          }}
        >
          {pending ? "処理中…" : accepting ? "受付を締め切る" : "受付を再開する"}
        </button>
        <CopyButton
          text={participantUrl}
          label="参加者用URL"
          doneLabel="コピーしました"
          className="btn btn-secondary btn-sm flex-1"
        />
      </div>
      <a href={lineShareUrl(title, participantUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
        LINEで送る
      </a>
      {error && !confirm && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={confirm}
        title="受付を締め切りますか"
        confirmLabel="締め切る"
        pending={pending}
        error={error}
        onClose={() => setConfirm(false)}
        onConfirm={() => toggle(false)}
      >
        参加者は回答も修正もできなくなります。あとから再開できます。
      </ConfirmDialog>
    </section>
  );
}
