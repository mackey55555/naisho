import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/*
 * 全体を許可する。/e /admin /created は Disallow しない。
 * Disallow するとクローラーがページを読めず noindex（X-Robots-Tag・meta）に気づけないため、
 * URL だけが検索結果に載ってトークンが漏れるおそれがある。noindex はそれらのページ側で付ける。
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
