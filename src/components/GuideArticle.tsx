import type { Metadata } from "next";
import Link from "next/link";
import { GUIDE_PUBLISHED, GUIDES, guideMeta, type GuideSlug } from "@/app/guide/guides";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { ChevronIcon } from "./icons";
import { JsonLd } from "./JsonLd";
import { OPERATOR_URL } from "./LegalPage";
import { SiteHeader } from "./SiteHeader";

export function guideMetadata(slug: GuideSlug): Metadata {
  const g = guideMeta(slug);
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guide/${slug}` },
    openGraph: { title: g.title, description: g.description, url: `/guide/${slug}`, type: "article" },
  };
}

/** 用途別ガイドの共通レイアウト。本文は .prose で整える */
export function GuideArticle({ slug, children }: { slug: GuideSlug; children: React.ReactNode }) {
  const g = guideMeta(slug);
  const url = `${SITE_URL}/guide/${slug}`;
  const related = GUIDES.filter((x) => x.slug !== slug);
  const [y, m, d] = GUIDE_PUBLISHED.split("-").map(Number);
  return (
    <main className="page reading-page">
      <SiteHeader linkHome />
      <nav aria-label="パンくずリスト" className="-mb-2 text-[12px] text-ink-muted">
        <ol className="m-0 flex list-none flex-wrap gap-x-2 p-0">
          <li>
            <Link href="/" className="text-ink-muted underline decoration-line-strong underline-offset-4">
              {SITE_NAME}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/guide" className="text-ink-muted underline decoration-line-strong underline-offset-4">
              ガイド
            </Link>
          </li>
        </ol>
      </nav>
      <article className="flex flex-col gap-10">
        <header className="flex flex-col gap-4">
          <p className="eyebrow font-latin uppercase" aria-hidden="true">
            Guide
          </p>
          <h1 className="date m-0 text-[24px] leading-[1.6] tracking-[0.04em] lg:text-[30px]">{g.title}</h1>
          <p className="m-0 text-[14px] leading-[1.95] text-ink-sub">{g.description}</p>
          <p className="m-0 text-[12px] text-ink-muted">
            <time dateTime={GUIDE_PUBLISHED}>{`${y}年${m}月${d}日`}</time>
          </p>
        </header>
        <div className="prose flex flex-col gap-10">{children}</div>
      </article>

      <aside className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6">
        <p className="date m-0 text-[18px] tracking-[0.04em]">回答は、幹事だけが開ける。</p>
        <p className="m-0 text-[13px] leading-[1.9] text-ink-sub">
          {SITE_NAME}は、回答がほかの参加者に見えない日程調整です。登録不要・無料で、すぐにつくれます。
        </p>
        <Link href="/" className="btn btn-primary">
          日程調整をつくる
        </Link>
      </aside>

      <nav aria-labelledby="related-h" className="flex flex-col gap-1">
        <h2 id="related-h" className="eyebrow m-0 mb-2 font-normal">
          ほかのガイド
        </h2>
        {related.map((r) => (
          <Link
            key={r.slug}
            href={`/guide/${r.slug}`}
            className="flex min-h-[56px] items-center justify-between gap-4 border-b border-line py-3 text-[14px] text-ink no-underline"
          >
            {r.title}
            <ChevronIcon className="shrink-0 text-ink-muted" />
          </Link>
        ))}
      </nav>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: g.title,
              description: g.description,
              url,
              mainEntityOfPage: url,
              inLanguage: "ja",
              datePublished: GUIDE_PUBLISHED,
              dateModified: GUIDE_PUBLISHED,
              image: `${SITE_URL}/opengraph-image`,
              author: { "@type": "Organization", name: "Arti", url: OPERATOR_URL },
              publisher: { "@type": "Organization", name: "Arti", url: OPERATOR_URL },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "ガイド", item: `${SITE_URL}/guide` },
                { "@type": "ListItem", position: 3, name: g.title, item: url },
              ],
            },
          ],
        }}
      />
    </main>
  );
}

export function GuideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="m-0 text-[18px] font-medium leading-[1.7] text-ink">{title}</h2>
      {children}
    </section>
  );
}
