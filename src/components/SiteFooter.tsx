import Link from "next/link";
import { OPERATOR_URL } from "./LegalPage";

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-6 pt-6 pb-10 text-center">
      <ul className="m-0 flex list-none flex-wrap justify-center gap-x-6 p-0">
        <li>
          <Link href="/guide" className="text-btn text-[12px]">
            ガイド
          </Link>
        </li>
        <li>
          <Link href="/terms" className="text-btn text-[12px]">
            利用規約
          </Link>
        </li>
        <li>
          <Link href="/privacy" className="text-btn text-[12px]">
            プライバシーポリシー
          </Link>
        </li>
      </ul>
      <p className="m-0 mt-2 text-[11px] tracking-[0.08em] text-ink-muted">
        運営：
        <a
          href={OPERATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="-my-3 inline-block py-3 text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
        >
          Arti
        </a>
      </p>
    </footer>
  );
}
