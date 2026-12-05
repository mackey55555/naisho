import { SiteHeader } from "./SiteHeader";

/** 利用規約・プライバシーポリシーの共通レイアウト */
export function LegalPage({
  eyebrow,
  title,
  lead,
  enacted,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: React.ReactNode;
  enacted: string;
  children: React.ReactNode;
}) {
  return (
    <main className="page legal-page">
      <SiteHeader linkHome />
      <div className="flex flex-col gap-4 pt-6">
        <p className="eyebrow font-latin uppercase" aria-hidden="true">
          {eyebrow}
        </p>
        <h1 className="date m-0 text-[26px] leading-[1.5] tracking-[0.06em]">{title}</h1>
        <p className="m-0 text-[14px] leading-[1.9] text-ink-sub">{lead}</p>
      </div>
      <div className="legal flex flex-col gap-9">{children}</div>
      <p className="m-0 text-[13px] text-ink-muted">制定日：{enacted}</p>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-[16px] font-medium leading-[1.7] text-ink">{title}</h2>
      {children}
    </section>
  );
}

export const OPERATOR = "Arti（槇原 瑛）";
export const OPERATOR_URL = "https://arti-lab.jp";
export const CONTACT_EMAIL = "a.makihara@arti-lab.jp";
/** 制定日。改定したときは制定日を残し、改定日を足す */
export const ENACTED = "2026年12月5日";
