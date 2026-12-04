import { SiteHeader } from "@/components/SiteHeader";
import { CreateEventForm } from "./CreateEventForm";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { deleted } = await searchParams;
  return (
    <main className="page">
      <SiteHeader />
      {deleted === "1" && (
        <p role="status" className="notice border-y border-line py-3">
          イベントを削除しました。回答もすべて消えています。
        </p>
      )}
      <div className="flex flex-col gap-3.5 pt-6 pb-2">
        <h1 className="date m-0 text-[32px] leading-[1.55] tracking-[0.08em]">
          回答は、
          <br />
          幹事だけが開ける。
        </h1>
        <p className="m-0 text-[13px] leading-[1.9] text-ink-sub">誰が来られないかは、誰にも見えない日程調整。</p>
      </div>
      <CreateEventForm />
    </main>
  );
}
