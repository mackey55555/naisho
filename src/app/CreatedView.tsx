"use client";

import { useSyncExternalStore } from "react";
import { UrlField } from "@/components/CopyButton";
import { LockIcon } from "@/components/icons";
import { lineShareUrl } from "@/lib/share";

const subscribe = () => () => {};

export function CreatedView({ slug, title, adminToken }: { slug: string; title: string; adminToken: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const participantUrl = `${origin}/e/${slug}`;
  const adminUrl = `${origin}/admin/${adminToken}`;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3 pt-2">
        <p className="eyebrow">READY</p>
        <h1 className="date m-0 text-[28px] leading-[1.5] tracking-[0.08em]">封筒ができました</h1>
        <p className="m-0 text-[14px] leading-[1.9] text-ink-sub">「{title}」</p>
      </div>

      <section className="field">
        <h2 className="field-label m-0 font-normal">参加者に送るURL</h2>
        <UrlField url={participantUrl} label="参加者用URL" />
        <a
          href={lineShareUrl(title, participantUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm mt-1"
        >
          LINEで送る
        </a>
      </section>

      <section className="flex flex-col gap-3 border-t border-line pt-6">
        <h2 className="field-label m-0 flex items-center gap-2 font-normal">
          <LockIcon />
          幹事用URL（あなただけが持つ鍵）
        </h2>
        <UrlField url={adminUrl} label="幹事用URL" />
        <p role="note" className="alert">
          このURLは再発行できません。必ず保存してください。
          <br />
          <span className="text-ink-sub">この画面を閉じると、もう表示できません。参加者には送らないでください。</span>
        </p>
        <a href={adminUrl} className="btn btn-primary mt-1">
          幹事画面を開く
        </a>
      </section>
    </div>
  );
}
