# OG 画像用フォント（サブセット）

`src/app/opengraph-image.tsx` で使う文字だけを含むサブセット。いずれも SIL Open Font License 1.1。

| ファイル | 元のフォント | 著作権 |
|---|---|---|
| ShipporiMincho-Medium-subset.ttf | Shippori Mincho Medium | Copyright 2020 The Shippori Mincho Project Authors |
| NotoSansJP-Regular-subset.ttf | Noto Sans JP Regular | Copyright 2014-2021 Adobe |
| CormorantGaramond-Medium-subset.ttf | Cormorant Garamond Medium | Copyright 2015 The Cormorant Project Authors |

ライセンス本文：https://openfontlicense.org/open-font-license-official-text/

OG 画像の文言を変えたときは、使う文字がサブセットに含まれているか確認し、必要なら作り直す：

```bash
pyftsubset ShipporiMincho-Medium.ttf --text="…" --output-file=assets/og/ShipporiMincho-Medium-subset.ttf
```
