export function lineShareUrl(title: string, url: string): string {
  const text = `「${title}」の日程調整です。\n回答は幹事にだけ届きます（ほかの人には見えません）。\n${url}`;
  return `https://line.me/R/share?text=${encodeURIComponent(text)}`;
}
