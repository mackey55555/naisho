import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <main className="page">
      <SiteHeader linkHome />
      <div className="flex flex-col gap-4 pt-10">
        <p className="eyebrow">NOT FOUND</p>
        <h1 className="date m-0 text-[26px] leading-[1.5] tracking-[0.06em]">封筒が見つかりません</h1>
        <p className="notice">
          URLが正しくないか、イベントが削除された可能性があります。届いたURLをもう一度確かめてください。
        </p>
      </div>
      <Link href="/" className="btn btn-secondary">
        日程調整をつくる
      </Link>
    </main>
  );
}
