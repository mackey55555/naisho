import type { Metadata } from "next";
import Link from "next/link";
import { ChevronIcon } from "@/components/icons";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_NAME } from "@/lib/site";
import { GUIDES } from "./guides";

export const metadata: Metadata = {
  title: "ガイド",
  description: `${SITE_NAME}を使った、回答がほかの人に見えない日程調整の進め方。飲み会や社内の集まりなど、場面ごとにまとめています。`,
  alternates: { canonical: "/guide" },
};

export default function GuideIndex() {
  return (
    <main className="page reading-page">
      <SiteHeader linkHome />
      <div className="flex flex-col gap-4 pt-6">
        <p className="eyebrow font-latin uppercase" aria-hidden="true">
          Guide
        </p>
        <h1 className="date m-0 text-[26px] leading-[1.5] tracking-[0.06em]">ガイド</h1>
        <p className="m-0 text-[14px] leading-[1.9] text-ink-sub">
          回答がほかの人に見えない日程調整の進め方を、場面ごとにまとめました。
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col border-t border-line p-0">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-b border-line">
            <Link href={`/guide/${g.slug}`} className="flex items-center justify-between gap-4 py-5 no-underline">
              <span className="flex flex-col gap-1.5">
                <span className="text-[15px] leading-[1.7] text-ink">{g.title}</span>
                <span className="text-[13px] leading-[1.8] text-ink-sub">{g.short}</span>
              </span>
              <ChevronIcon className="shrink-0 text-ink-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="btn btn-secondary">
        日程調整をつくる
      </Link>
    </main>
  );
}
