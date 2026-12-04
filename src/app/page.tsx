import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { CreateEventForm } from "./CreateEventForm";

const STEPS = [
  ["候補日を書いて、封筒をつくる", "登録やログインはいりません。"],
  ["参加者用URLを、LINEなどで送る", "参加者は名前と ○ △ × だけで答えられます。"],
  ["届いた封筒は、幹事だけが開ける", "誰が来られないかは、ほかの参加者には見えません。"],
] as const;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home({ searchParams }: PageProps<"/">) {
  const { deleted } = await searchParams;
  return (
    <main className="page page-split">
      <SiteHeader />
      {deleted === "1" && (
        <p role="status" className="notice border-y border-line py-3">
          イベントを削除しました。回答もすべて消えています。
        </p>
      )}
      <div className="split">
        <div className="split-aside is-sticky">
          <div className="flex flex-col gap-3.5 pt-6 pb-2 lg:pt-10">
            <h1 className="date m-0 text-[32px] leading-[1.55] tracking-[0.08em] lg:text-[40px] lg:leading-[1.55]">
              回答は、
              <br />
              幹事だけが開ける。
            </h1>
            <p className="m-0 text-[13px] leading-[1.9] text-ink-sub lg:text-[15px]">
              誰が来られないかは、誰にも見えない日程調整。
            </p>
          </div>
          {/* PC では空いた左側に使い方を出す */}
          <ol className="m-0 hidden list-none flex-col border-t border-line p-0 lg:flex">
            {STEPS.map(([title, note], i) => (
              <li key={title} className="flex gap-5 border-b border-line py-5">
                <span className="font-latin text-[22px] leading-none text-ink-muted [font-variant-numeric:lining-nums]">{i + 1}</span>
                <span className="flex flex-col gap-1">
                  <span className="text-[14px] text-ink">{title}</span>
                  <span className="text-[12px] leading-[1.7] text-ink-muted">{note}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="split-main lg:pt-10">
          <CreateEventForm />
        </div>
      </div>
    </main>
  );
}
