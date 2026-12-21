/** 構造化データ（JSON-LD）。< をエスケープして、文面に何が入っても script を閉じられないようにする */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}
