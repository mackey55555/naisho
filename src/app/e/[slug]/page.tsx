import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getOwnResponse, getPublicEvent, isAccepting } from "@/lib/data/participant";
import { responseCookieName } from "@/lib/tokens";
import { EventIntro } from "./EventIntro";
import { ResponseForm } from "./ResponseForm";

/*
 * 参加者の回答画面。
 * クライアントに渡すのは「イベントの公開情報」と「自分の回答」だけ。
 * 他人の名前・回答・回答人数・集計は取得すらしない。
 */

export async function generateMetadata({ params }: PageProps<"/e/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) return { title: "回答する" };
  const title = `${ev.title} の日程調整`;
  const description = "回答は幹事にだけ届きます。ほかの参加者には見えません。";
  // ページで openGraph を指定するとレイアウトの設定が置き換わるので、画像もここで指定する
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "naisho",
      locale: "ja_JP",
      type: "website",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "naisho — 回答は、幹事だけが開ける。" }],
    },
  };
}

export default async function AnswerPage({ params }: PageProps<"/e/[slug]">) {
  const { slug } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) notFound();

  const jar = await cookies();
  const own = await getOwnResponse(ev.id, jar.get(responseCookieName(slug))?.value);
  const accepting = isAccepting(ev);

  return (
    <main className="page page-split">
      <SiteHeader />
      <div className="split">
      <EventIntro title={ev.title} memo={ev.memo} deadlineAt={ev.deadlineAt} />
      <div className="split-main lg:pt-2">
      {!accepting ? (
        <section className="flex flex-col gap-4">
          <p className="date m-0 text-[20px] tracking-[0.06em]">回答を締め切りました</p>
          <p className="notice">日程は幹事からの連絡をお待ちください。</p>
          {own && (
            <Link href={`/e/${slug}/sealed`} className="btn btn-secondary">
              自分の控えを見る
            </Link>
          )}
        </section>
      ) : (
        <>
          {own && (
            <p role="status" className="notice -mb-2">
              前回の回答が入っています。直して送り直せます。
            </p>
          )}
          <ResponseForm
            slug={slug}
            candidates={ev.candidates}
            initial={own ? { name: own.name, comment: own.comment, answers: own.answers } : null}
          />
        </>
      )}
      </div>
      </div>
    </main>
  );
}
