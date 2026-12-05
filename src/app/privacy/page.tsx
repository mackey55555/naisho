import type { Metadata } from "next";
import { CONTACT_EMAIL, ENACTED, LegalPage, LegalSection, OPERATOR, OPERATOR_URL } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: `日程調整サービス「${SITE_NAME}」のプライバシーポリシーです。`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="プライバシーポリシー"
      lead={`日程調整サービス「${SITE_NAME}」（以下「本サービス」）で取得する情報と、その取り扱いについて説明します。`}
      enacted={ENACTED}
    >
      <LegalSection title="1. 運営者">
        <p>
          <a href={OPERATOR_URL} target="_blank" rel="noopener noreferrer">
            {OPERATOR}
          </a>
        </p>
        <p>
          連絡先：<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </LegalSection>

      <LegalSection title="2. 取得する情報">
        <ul>
          <li>幹事が入力するイベントの内容（イベント名、メモ、候補日、回答の締め切り）</li>
          <li>参加者が入力する名前、回答（○ △ ×）、コメント</li>
          <li>
            回答を直せるようにするために、参加者のブラウザに保存する Cookie（本人の回答であることを確かめるための文字列です）
          </li>
          <li>
            不正利用を防ぐために、アクセス元の IP アドレスから計算したハッシュ値（IP アドレスそのものは保存しません）
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. 利用目的">
        <ul>
          <li>日程調整の機能を提供するため（回答の受け付け、幹事への集計結果の表示など）</li>
          <li>参加者が自分の回答を直せるようにするため</li>
          <li>短時間の大量アクセスなど、不正な利用を防ぐため</li>
          <li>お問い合わせに対応するため</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. 第三者への提供">
        <p>取得した情報を第三者に提供しません。ただし、法令に基づく場合を除きます。</p>
        <p>
          なお、本サービスのサーバーとデータベースには、外部の事業者（Vercel Inc.、Neon）のサービスを利用しており、情報はこれらのサービス上に保存されます。
        </p>
      </LegalSection>

      <LegalSection title="5. 広告・外部のトラッキング">
        <p>本サービスには広告を表示しません。アクセス解析などの外部のトラッキングツールも使っていません。</p>
      </LegalSection>

      <LegalSection title="6. 保存期間と自動削除">
        <p>
          イベントとその回答は、回答の締め切りから90日たつと自動で削除します。締め切りを決めていないイベントは、最後に回答が送られた（または直された）日から90日で削除します。
        </p>
        <p>不正利用を防ぐための IP アドレスのハッシュ値は、必要な期間がすぎたものから順に削除します。</p>
      </LegalSection>

      <LegalSection title="7. 削除の依頼">
        <ul>
          <li>幹事は、幹事画面からいつでもイベントを削除できます。イベントを削除すると、回答もすべて削除されます。</li>
          <li>
            参加者が自分の回答の削除を希望する場合は、イベントの幹事に依頼するか、上記の連絡先までご連絡ください。ご連絡の際は、対象のイベントがわかるように参加者用URLを添えてください。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="8. このポリシーの改定">
        <p>必要に応じてこのポリシーを改定することがあります。改定後の内容は、このページに掲載します。</p>
      </LegalSection>
    </LegalPage>
  );
}
