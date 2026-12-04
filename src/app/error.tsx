"use client";

import { SiteHeader } from "@/components/SiteHeader";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page">
      <SiteHeader linkHome />
      <div className="flex flex-col gap-4 pt-10">
        <p className="eyebrow">ERROR</p>
        <h1 className="date m-0 text-[26px] leading-[1.5] tracking-[0.06em]">うまく開けませんでした</h1>
        <p className="notice">通信が不安定か、アプリが更新された可能性があります。もう一度お試しください。</p>
      </div>
      <button type="button" className="btn btn-primary" onClick={() => (reset(), window.location.reload())}>
        もう一度読み込む
      </button>
    </main>
  );
}
