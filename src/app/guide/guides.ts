/** 用途別ガイドの一覧（一覧ページ・関連リンク・sitemap で共通に使う） */
export const GUIDES = [
  {
    slug: "nomikai",
    title: "飲み会の日程調整で、誰が来られないかを知られたくないとき",
    description:
      "飲み会や忘年会の日程調整で、自分だけ × なのが周りに見えるのは気まずいもの。回答を幹事だけに届ける日程調整のやり方と、角が立たない進め方をまとめました。",
    short: "飲み会・忘年会で、× を付けた人が周りに見えないように",
  },
  {
    slug: "private-answers",
    title: "回答が他の人に見えない日程調整のやり方",
    description:
      "ほかの参加者に回答を見せずに日程を調整する方法です。参加者と幹事にそれぞれ何が見えるのか、匿名アンケートとの違い、使い方の手順を説明します。",
    short: "誰に何が見えるのか、匿名アンケートとの違い",
  },
  {
    slug: "workplace",
    title: "社内の飲み会・送別会の日程を、角を立てずに決める方法",
    description:
      "上司や先輩もいる社内の集まりは、日程調整の回答ひとつにも気をつかいます。回答を幹事だけに届けて、立場を気にせず都合を書いてもらう進め方を紹介します。",
    short: "上司や先輩がいても、都合をそのまま書いてもらうには",
  },
] as const;

export type GuideSlug = (typeof GUIDES)[number]["slug"];

/** 公開日（構造化データと画面に出す） */
export const GUIDE_PUBLISHED = "2026-12-21";

export function guideMeta(slug: GuideSlug) {
  return GUIDES.find((g) => g.slug === slug)!;
}
