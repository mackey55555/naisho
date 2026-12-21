import { ChevronIcon } from "@/components/icons";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { GUIDES } from "./guide/guides";

/*
 * トップページの作成フォームの下に置く説明（特長・使い方・よくある質問）。
 * FAQ の文面は JSON-LD（FAQPage）と共通にしている。
 */

const FEATURES = [
  {
    title: "回答は、幹事にだけ届く",
    body: "参加者の画面には、ほかの人の名前も ○ △ × も、回答した人数も出ません。誰が来られないかが、まわりに伝わりません。",
  },
  {
    title: "登録不要・無料",
    body: "アカウント登録もログインもいりません。無料で使えて、広告も出ません。",
  },
  {
    title: "スマホだけで完結",
    body: "参加者用URLは、LINE などでそのまま送れます。参加者は名前と ○ △ × を選ぶだけです。",
  },
] as const;

const STEPS = [
  {
    title: "候補日を書いて、封筒をつくる",
    body: "イベント名と候補日を入れて作成します。幹事用URLと参加者用URLが発行されます。",
  },
  {
    title: "参加者用URLを送る",
    body: "LINE やメールで参加者に送ります。幹事用URLは自分だけで保管してください。",
  },
  {
    title: "幹事用URLで結果を開く",
    body: "全員の回答と、○ の多い順の集計を見られます。決まった日を告知する文面も作れます。",
  },
] as const;

export const FAQ = [
  {
    q: "ほかの参加者の回答は、本当に見えませんか？",
    a: "見えません。参加者の画面に出るのは、イベント名・候補日と、自分の回答だけです。ほかの人の名前・回答・回答人数は、参加者のブラウザには送られません。全員の回答を見られるのは、幹事用URLを開いた人だけです。",
  },
  {
    q: "幹事用URLをなくしました。再発行できますか？",
    a: "再発行はできません。ログインのない仕組みのため、幹事用URLそのものが幹事であることの確認になっています。作成した直後に表示される幹事用URLを、ブックマークやメモに保存しておいてください。",
  },
  {
    q: "送った回答を直すには？",
    a: "回答したときと同じブラウザで参加者用URLを開くと、自分の回答が入った状態で表示され、そのまま直せます。別のスマホやパソコンから直すときは、回答後に表示される「編集用URL」を開いてください。",
  },
  {
    q: "イベントや回答は、いつ消えますか？",
    a: "回答の締め切りから90日たつと、イベントと回答は自動で削除されます。締め切りを決めていないイベントは、最後に回答が送られた（または直された）日から90日で削除されます。幹事は幹事画面からいつでも削除できます。",
  },
  {
    q: "料金はかかりますか？ 広告は出ますか？",
    a: "無料で使えます。広告は出ません。",
  },
] as const;

function SectionHead({ en, ja, id }: { en: string; ja: string; id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="eyebrow font-latin uppercase" aria-hidden="true">
        {en}
      </p>
      <h2 id={id} className="date m-0 text-[22px] leading-[1.6] tracking-[0.06em] lg:text-[26px]">
        {ja}
      </h2>
    </div>
  );
}

export function HomeGuide() {
  return (
    <div className="flex flex-col gap-16 border-t border-line pt-12 lg:gap-24 lg:pt-20">
      <section aria-labelledby="features" className="flex flex-col gap-7 lg:gap-10">
        <SectionHead en="Features" ja="ナイショの特長" id="features" />
        <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-3 lg:gap-6">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-6">
              <h3 className="m-0 text-[15px] font-medium text-ink">{f.title}</h3>
              <p className="m-0 text-[13px] leading-[1.9] text-ink-sub">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="howto" className="flex flex-col gap-7 lg:gap-10">
        <SectionHead en="How to use" ja="使いかた" id="howto" />
        <ol className="m-0 grid list-none border-t border-line p-0 lg:grid-cols-3 lg:gap-10 lg:border-t-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-5 border-b border-line py-5 lg:flex-col lg:gap-3 lg:border-t lg:border-b-0 lg:pt-6">
              <span className="font-latin text-[24px] leading-none text-accent [font-variant-numeric:lining-nums]" aria-hidden="true">
                {i + 1}
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[15px] text-ink">
                  <span className="sr-only">{`ステップ${i + 1}：`}</span>
                  {s.title}
                </span>
                <span className="text-[13px] leading-[1.9] text-ink-sub">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="guides" className="flex flex-col gap-7 lg:gap-10">
        <SectionHead en="Guide" ja="場面別のガイド" id="guides" />
        <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-3 lg:gap-6">
          {GUIDES.map((g) => (
            <li key={g.slug} className="flex">
              <Link
                href={`/guide/${g.slug}`}
                className="flex w-full flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-6 no-underline"
              >
                <span className="text-[15px] leading-[1.7] font-medium text-ink">{g.title}</span>
                <span className="flex items-center gap-1 text-[13px] text-ink-sub">
                  読む
                  <ChevronIcon size={14} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq" className="flex flex-col gap-7 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-[88px]">
        <SectionHead en="FAQ" ja="よくある質問" id="faq" />
        <div className="border-t border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] text-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronIcon className="shrink-0 rotate-90 text-ink-muted transition-transform group-open:-rotate-90" />
              </summary>
              <p className="m-0 pb-5 text-[13px] leading-[1.9] text-ink-sub">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

/** 検索エンジン向けの FAQ（画面の FAQ と同じ文面） */
export function FaqJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }}
    />
  );
}
