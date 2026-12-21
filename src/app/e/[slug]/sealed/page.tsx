import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { UrlField } from "@/components/CopyButton";
import { NAI_PATH, placeNai } from "@/components/nai-glyph";
import { ChevronIcon } from "@/components/icons";
import { SiteHeader } from "@/components/SiteHeader";
import { getOwnResponse, getPublicEvent, isAccepting } from "@/lib/data/participant";
import { MARKS } from "@/lib/format";
import { getOrigin } from "@/lib/origin";
import { responseCookieName } from "@/lib/tokens";

export const metadata: Metadata = { title: "封をしました" };

function SealedEnvelope() {
  return (
    <svg width="200" height="136" viewBox="0 0 200 136" role="img" aria-label="封をした封筒">
      <rect x="1" y="1" width="198" height="134" rx="10" fill="var(--color-surface)" stroke="var(--color-line-strong)" strokeWidth="1" />
      <path d="M2 6 L100 76 L198 6" fill="none" stroke="var(--color-line-strong)" strokeWidth="1" />
      <circle cx="100" cy="76" r="20" fill="var(--color-bg)" stroke="var(--color-accent)" strokeWidth="1" />
      <path d={NAI_PATH} transform={placeNai(100, 76.5, 22.5)} fill="var(--color-accent)" />
    </svg>
  );
}

export default async function SealedPage({ params }: PageProps<"/e/[slug]/sealed">) {
  const { slug } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) notFound();
  const jar = await cookies();
  const token = jar.get(responseCookieName(slug))?.value;
  const own = await getOwnResponse(ev.id, token);
  if (!own || !token) redirect(`/e/${slug}`);

  const editUrl = `${await getOrigin()}/e/${slug}/edit/${token}`;
  const accepting = isAccepting(ev);

  return (
    <main className="page page-split">
      <SiteHeader />
      <div className="split">
      <div className="split-aside is-sticky">
      <div className="flex flex-col items-center gap-5 pt-8 pb-2 lg:items-start lg:pt-10">
        <SealedEnvelope />
        <h1 className="date m-0 text-[28px] tracking-[0.1em]">封をしました</h1>
        <p className="m-0 text-center text-[13px] leading-[1.9] text-ink-sub lg:text-left lg:text-[14px]">
          あなたの回答は、幹事だけが開封できます。
          <br />
          ほかの参加者には届いていません。
        </p>
      </div>
      </div>
      <div className="split-main lg:pt-10">

      <section className="flex flex-col gap-1 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
        <p className="eyebrow mb-2">YOUR COPY</p>
        <p className="m-0 mb-2 text-[13px] text-ink-sub">
          {ev.title}　／　{own.name}
        </p>
        <dl className="m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2.5 text-[14px]">
          {ev.candidates.map((c) => {
            const v = own.answers[c.id];
            return (
              <div key={c.id} className="contents">
                <dt className="date break-words">{c.label}</dt>
                <dd className={`m-0 text-right ${v === 0 || v === undefined ? "text-ink-muted" : ""}`}>
                  {v === undefined ? "未回答" : `${MARKS[v].mark} ${MARKS[v].word}`}
                </dd>
              </div>
            );
          })}
        </dl>
        {own.comment && (
          <p className="m-0 mt-3 text-[13px] leading-[1.8] whitespace-pre-wrap text-ink-sub">ひとこと：{own.comment}</p>
        )}
      </section>

      <section className="field">
        <h2 className="field-label m-0 font-normal">別の端末から直すとき</h2>
        <UrlField url={editUrl} label="編集用URL" />
        <p className="field-note">このURLを知っている人は、あなたの回答を直せます。人には送らないでください。</p>
      </section>

      {accepting ? (
        <Link href={`/e/${slug}`} className="btn btn-secondary">
          回答を直す
        </Link>
      ) : (
        <p className="notice text-center">回答は締め切られました。</p>
      )}

      {/* 回答した人が、次は幹事として使えるように */}
      <section className="mt-6 flex flex-col gap-2 border-t border-line pt-8" aria-labelledby="next-h">
        <h2 id="next-h" className="date m-0 text-[18px] tracking-[0.06em]">
          次の集まりは、ナイショで
        </h2>
        <p className="m-0 text-[13px] leading-[1.9] text-ink-sub">
          回答がほかの人に見えない日程調整を、登録不要・無料でつくれます。
        </p>
        <Link href="/" className="text-btn -ml-1 self-start">
          日程調整をつくる
          <ChevronIcon size={14} className="ml-1" />
        </Link>
      </section>
      </div>
      </div>
    </main>
  );
}
