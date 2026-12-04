import { NAI_PATH, placeNai } from "./nai-glyph";
import Link from "next/link";

/** ロゴマーク：アクセント色の細い円（封蝋の輪郭）の中に明朝の「内」 */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="10.5" fill="none" stroke="var(--color-accent)" strokeWidth="1" />
      <path d={NAI_PATH} transform={placeNai(11, 11.2, 11.6)} fill="var(--color-accent)" />
    </svg>
  );
}

export function SiteHeader({ admin = false, linkHome = false }: { admin?: boolean; linkHome?: boolean }) {
  const logo = (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-latin text-[15px] font-medium tracking-logo text-ink">NAISHO</span>
    </span>
  );
  return (
    <header className="flex min-h-[44px] items-center justify-between">
      {linkHome ? (
        <Link href="/" className="flex min-h-[44px] items-center no-underline" aria-label="naisho トップへ">
          {logo}
        </Link>
      ) : (
        logo
      )}
      {admin && (
        <span className="rounded-xl border border-accent px-2.5 py-[3px] text-[11px] tracking-[0.1em] text-accent">
          幹事専用
        </span>
      )}
    </header>
  );
}
