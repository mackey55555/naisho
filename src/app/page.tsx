import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { OPERATOR_URL } from "@/components/LegalPage";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { CreateEventForm } from "./CreateEventForm";
import { FaqJsonLd, HomeGuide } from "./HomeGuide";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// 検索結果のサイト名と、サービスの種類を伝える構造化データ
const SITE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ["naisho", "NAISHO"],
      url: `${SITE_URL}/`,
      inLanguage: "ja",
    },
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "ja",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
      publisher: { "@type": "Organization", name: "Arti", url: OPERATOR_URL },
    },
  ],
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
            {/* h1 は検索されることばで。大きなキャッチコピーは見た目のための段落にする */}
            <h1 className="m-0 text-[13px] font-medium tracking-[0.08em] text-accent lg:text-[14px]">
              回答が他の人に見えない日程調整
            </h1>
            <p className="date m-0 text-[32px] leading-[1.55] tracking-[0.08em] lg:text-[40px] lg:leading-[1.55]">
              回答は、
              <br />
              幹事だけが開ける。
            </p>
            <p className="m-0 text-[13px] leading-[1.9] text-ink-sub lg:text-[15px]">
              飲み会や集まりの日程調整を、登録不要・無料で。誰が来られないかは、ほかの参加者には見えません。
            </p>
          </div>
        </div>
        <div className="split-main lg:pt-10">
          <CreateEventForm />
        </div>
      </div>
      <HomeGuide />
      <FaqJsonLd />
      <JsonLd data={SITE_LD} />
    </main>
  );
}
