"use client";

import { useEffect, useRef, useState } from "react";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 下の方法を試す
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

type Props = {
  text: string | (() => string);
  label?: string;
  doneLabel?: string;
  className?: string;
};

export function CopyButton({ text, label = "コピー", doneLabel = "コピーしました", className }: Props) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const ok = await copyText(typeof text === "function" ? text() : text);
        setState(ok ? "done" : "failed");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 2000);
      }}
    >
      <span aria-live="polite">{state === "done" ? doneLabel : state === "failed" ? "コピーできませんでした" : label}</span>
    </button>
  );
}

/** URL を1行で見せて、右端にコピーボタンを置く入れ物 */
export function UrlField({ url, label }: { url: string; label: string }) {
  return (
    <div className="flex h-[52px] items-center gap-2 rounded-xl border border-line bg-surface py-0 pr-1.5 pl-4">
      <span className="min-w-0 flex-1 truncate text-[13px] text-ink-muted" title={url}>
        {url.replace(/^https?:\/\//, "")}
      </span>
      <CopyButton
        text={url}
        label="コピー"
        doneLabel="コピー済み"
        className="h-10 min-w-[44px] shrink-0 cursor-pointer rounded-[20px] bg-line px-4 text-[13px] text-ink"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
