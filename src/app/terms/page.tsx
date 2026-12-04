import type { Metadata } from "next";
import Link from "next/link";
import { ENACTED, LegalPage, LegalSection, OPERATOR } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "利用規約",
  description: `日程調整サービス「${SITE_NAME}」の利用規約です。`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="利用規約"
      lead={`この利用規約は、${OPERATOR}（以下「運営者」）が提供する日程調整サービス「${SITE_NAME}」（以下「本サービス」）の利用について定めるものです。本サービスを利用する方は、この規約に同意したうえでご利用ください。`}
      enacted={ENACTED}
    >
      <LegalSection title="1. サービスの提供">
        <p>本サービスは無料で提供します。利用にあたって、アカウントの登録は必要ありません。</p>
      </LegalSection>

      <LegalSection title="2. 禁止事項">
        <p>本サービスの利用にあたり、次の行為を禁止します。</p>
        <ul>
          <li>法令に違反する目的での利用、または法令に違反する行為</li>
          <li>他人になりすます行為</li>
          <li>本サービスのサーバーやネットワークに過度な負荷をかける行為</li>
          <li>スパム行為（大量のイベントの作成、迷惑な内容の送信など）</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. 違反があった場合">
        <p>前条の禁止事項に違反するイベントは、運営者が予告なく削除することがあります。</p>
      </LegalSection>

      <LegalSection title="4. 免責">
        <p>
          本サービスは現状のまま提供します。運営者は、本サービスの利用によって利用者に生じた損害について、運営者の故意または重大な過失による場合を除き、責任を負いません。
        </p>
      </LegalSection>

      <LegalSection title="5. 規約の改定">
        <p>運営者は、必要に応じてこの規約を改定することがあります。改定後の規約は、このページに掲載します。</p>
      </LegalSection>

      <LegalSection title="6. 準拠法・管轄">
        <p>
          この規約は日本法に準拠します。本サービスに関して紛争が生じた場合は、岡山地方裁判所を第一審の専属的合意管轄裁判所とします。
        </p>
      </LegalSection>

      <LegalSection title="7. 個人情報の取り扱い">
        <p>
          本サービスでの情報の取り扱いについては、<Link href="/privacy">プライバシーポリシー</Link>をご覧ください。
        </p>
      </LegalSection>
    </LegalPage>
  );
}
