import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Sans_JP, Shippori_Mincho } from "next/font/google";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

const shipporiMincho = Shippori_Mincho({
  variable: "--font-shippori-mincho",
  weight: ["500"],
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["500"],
  subsets: ["latin"],
  display: "swap",
});

// OG 画像などの絶対URLの基準。Vercel では本番ドメインが環境変数で渡される
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "naisho — 回答は、幹事だけが開ける。",
    template: "%s | naisho",
  },
  description: "誰が来られないかは、誰にも見えない日程調整。",
  applicationName: "naisho",
  openGraph: {
    siteName: "naisho",
    title: "naisho — 回答は、幹事だけが開ける。",
    description: "誰が来られないかは、誰にも見えない日程調整。",
    locale: "ja_JP",
    type: "website",
  },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  themeColor: "#F5F6F9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${notoSansJp.variable} ${shipporiMincho.variable} ${cormorant.variable} antialiased`}
    >
      <body className="min-h-dvh bg-bg text-ink">{children}</body>
    </html>
  );
}
