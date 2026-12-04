"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  confirmDisabled?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

/** 確認ダイアログ（ネイティブの <dialog> を使う） */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "やめる",
  pending = false,
  confirmDisabled = false,
  error,
  onConfirm,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="confirm-title"
      onClose={onClose}
      onCancel={(e) => {
        if (pending) e.preventDefault();
      }}
    >
      <div className="flex flex-col gap-5">
        <h2 id="confirm-title" className="date m-0 text-[19px] leading-[1.6]">
          {title}
        </h2>
        {children && <div className="text-[14px] leading-[1.8] text-ink-sub">{children}</div>}
        {error && (
          <p role="alert" className="alert">
            {error}
          </p>
        )}
        <div className="flex gap-2.5">
          <button type="button" className="btn btn-secondary btn-sm flex-1" onClick={onClose} disabled={pending}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm flex-1"
            onClick={onConfirm}
            disabled={pending || confirmDisabled}
          >
            {pending ? "処理中…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
