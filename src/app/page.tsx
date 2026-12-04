// ステップ1の確認用。ステップ2でイベント作成画面に置き換える。
const tokens = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["line", "bg-line"],
  ["line-strong", "bg-line-strong"],
  ["ink", "bg-ink"],
  ["ink-sub", "bg-ink-sub"],
  ["ink-muted", "bg-ink-muted"],
  ["accent", "bg-accent"],
  ["bar-sub", "bg-bar-sub"],
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex max-w-[480px] flex-col gap-7 px-6 py-6">
      <header className="flex items-center gap-2.5">
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="10" fill="none" className="stroke-accent" strokeWidth="1" />
          <text x="11" y="15" textAnchor="middle" fontSize="11" className="fill-accent font-mincho">
            内
          </text>
        </svg>
        <span className="font-latin text-[15px] font-medium tracking-logo">NAISHO</span>
      </header>
      <h1 className="font-mincho text-[32px] font-medium leading-[1.55] tracking-[0.08em]">
        回答は、
        <br />
        幹事だけが開ける。
      </h1>
      <p className="text-[11px] tracking-eyebrow text-ink-muted">TOKENS</p>
      <ul className="flex flex-col gap-2">
        {tokens.map(([name, cls]) => (
          <li key={name} className="flex items-center gap-3 text-sm text-ink-sub">
            <span className={`h-8 w-8 rounded-full border border-line ${cls}`} />
            {name}
          </li>
        ))}
      </ul>
    </main>
  );
}
