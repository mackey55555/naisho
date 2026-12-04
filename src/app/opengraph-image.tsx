import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_IMAGE_ALT } from "@/lib/site";

/*
 * サイト共通の OG 画像（1200×630）。イベント名や回答の情報は一切入れない。
 * フォントは assets/og/ のサブセット（使う文字だけ）。文言を変えたら assets/og/README.md を見て作り直す。
 */

export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#F5F6F9";
const INK = "#0F1A36";
const INK_SUB = "#3E4864";
const ACCENT = "#8A6A2F";

export default async function OpengraphImage() {
  const dir = join(process.cwd(), "assets/og");
  const [mincho, sans, latin, seal] = await Promise.all([
    readFile(join(dir, "ShipporiMincho-Medium-subset.ttf")),
    readFile(join(dir, "NotoSansJP-Regular-subset.ttf")),
    readFile(join(dir, "CormorantGaramond-Medium-subset.ttf")),
    readFile(join(dir, "seal.svg"), "utf8"),
  ]);
  const sealSrc = `data:image/svg+xml;base64,${Buffer.from(seal).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: BG,
          padding: "0 96px 0 110px",
        }}
      >
        <img src={sealSrc} width={320} height={320} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 84 }}>
          <div style={{ fontFamily: "Cormorant", fontSize: 34, letterSpacing: "0.32em", color: INK }}>NAISHO</div>
          <div style={{ width: 40, height: 2, background: ACCENT, margin: "26px 0 30px" }} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Shippori Mincho",
              fontSize: 64,
              lineHeight: 1.35,
              color: INK,
            }}
          >
            <span>回答は、</span>
            <span>幹事だけが開ける。</span>
          </div>
          <div style={{ fontFamily: "Noto Sans JP", fontSize: 26, color: INK_SUB, marginTop: 30 }}>
            誰が来られないかは、誰にも見えない日程調整。
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Shippori Mincho", data: mincho, weight: 500, style: "normal" },
        { name: "Noto Sans JP", data: sans, weight: 400, style: "normal" },
        { name: "Cormorant", data: latin, weight: 500, style: "normal" },
      ],
    },
  );
}
