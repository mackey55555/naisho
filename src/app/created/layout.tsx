import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/site";

// イベントに関わるページは検索結果に出さない（レスポンスヘッダーの X-Robots-Tag と二重にかける）
export const metadata: Metadata = { robots: PRIVATE_ROBOTS };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
