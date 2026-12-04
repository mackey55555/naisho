import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getOwnResponse, getPublicEvent, isAccepting } from "@/lib/data/participant";
import { EventIntro } from "../../EventIntro";
import { ResponseForm } from "../../ResponseForm";
import { AdoptCookie } from "./AdoptCookie";

export const metadata: Metadata = { title: "回答を直す" };

export default async function EditPage({ params }: PageProps<"/e/[slug]/edit/[editToken]">) {
  const { slug, editToken } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) notFound();
  const own = await getOwnResponse(ev.id, editToken);
  if (!own) notFound();
  const accepting = isAccepting(ev);

  return (
    <main className="page page-split">
      {/* このブラウザでも直せるように Cookie を付け直す */}
      <AdoptCookie slug={slug} editToken={editToken} />
      <SiteHeader />
      <div className="split">
      <EventIntro title={ev.title} memo={ev.memo} deadlineAt={ev.deadlineAt} />
      <div className="split-main lg:pt-2">
      {!accepting ? (
        <section className="flex flex-col gap-4">
          <p className="date m-0 text-[20px] tracking-[0.06em]">回答を締め切りました</p>
          <Link href={`/e/${slug}/sealed`} className="btn btn-secondary">
            自分の控えを見る
          </Link>
        </section>
      ) : (
        <ResponseForm
          slug={slug}
          candidates={ev.candidates}
          initial={{ name: own.name, comment: own.comment, answers: own.answers }}
          editToken={editToken}
        />
      )}
      </div>
      </div>
    </main>
  );
}
