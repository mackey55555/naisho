import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { CreateEventForm } from "./CreateEventForm";
import { FaqJsonLd, HomeGuide } from "./HomeGuide";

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
        </div>
        <div className="split-main lg:pt-10">
          <CreateEventForm />
        </div>
      </div>
      <HomeGuide />
      <FaqJsonLd />
    </main>
  );
}
