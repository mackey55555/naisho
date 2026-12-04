import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 全ページがリクエストごとに動的で、回答データはキャッシュさせたくないため
  // Cache Components（PPR）は使わない。
  cacheComponents: false,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // トークン入りのURLが外部サイトに Referer として漏れないようにする
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
