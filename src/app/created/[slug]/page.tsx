import { notFound } from "next/navigation";
import Link from "next/link";
import { UrlField } from "@/components/CopyButton";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicEvent } from "@/lib/data/participant";
import { getOrigin } from "@/lib/origin";
import { lineShareUrl } from "@/lib/share";

/*
 * 作成直後の画面を再読み込みしたときに来る。
 * 幹事用URLは作成時の1回しか表示しないので、ここでは出さない。
 */
export default async function CreatedPage({ params }: PageProps<"/created/[slug]">) {
  const { slug } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) notFound();
  const url = `${await getOrigin()}/e/${ev.slug}`;

  return (
    <main className="page">
      <SiteHeader linkHome />
      <div className="flex flex-col gap-3 pt-2">
        <p className="eyebrow">READY</p>
        <h1 className="date m-0 text-[28px] leading-[1.5] tracking-[0.08em]">封筒ができました</h1>
        <p className="m-0 text-[14px] leading-[1.9] text-ink-sub">「{ev.title}」</p>
      </div>
      <section className="field">
        <h2 className="field-label m-0 font-normal">参加者に送るURL</h2>
        <UrlField url={url} label="参加者用URL" />
        <a href={lineShareUrl(ev.title, url)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-1">
          LINEで送る
        </a>
      </section>
      <p className="notice border-t border-line pt-6">
        幹事用URLは、作成したときに一度だけ表示しています。保存したURLから幹事画面を開いてください。
      </p>
      <Link href="/" className="btn btn-secondary">
        新しくつくる
      </Link>
    </main>
  );
}
