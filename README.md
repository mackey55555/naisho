# naisho

回答非公開の日程調整アプリ。参加者は他人の回答を一切見られず、全員の回答を見られるのは幹事だけ。

## 構成

- Next.js 16（App Router / Server Actions）、Tailwind CSS v4、Drizzle ORM + Neon（HTTP ドライバ）
- 認証なし。URL のトークンで権限を分ける
  - 参加者：`/e/[slug]`（slug は nanoid(10)）
  - 回答の編集：Cookie `r_<slug>`（httpOnly・90日）または `/e/[slug]/edit/[editToken]`
  - 幹事：`/admin/[adminToken]`（adminToken は nanoid(24)。作成時に一度だけ表示し、DB には sha256 だけを保存）

| URL | 内容 |
|---|---|
| `/` | イベント作成 |
| `/created/[slug]` | 作成完了（再読み込み時は参加者用URLのみ） |
| `/e/[slug]` | 回答 |
| `/e/[slug]/sealed` | 送信完了（自分の控え） |
| `/e/[slug]/edit/[editToken]` | 別端末からの編集 |
| `/admin/[adminToken]` | 集計・全回答・イベント管理 |
| `/admin/[adminToken]/csv` | 出欠表CSV（UTF-8 BOM付き） |

## 秘匿性の担保

- 参加者向けのデータ取得は [src/lib/data/participant.ts](src/lib/data/participant.ts) にまとめ、他人の回答・人数・集計を読むクエリを置いていない
- 幹事向けのデータ取得 [src/lib/data/admin.ts](src/lib/data/admin.ts) は adminToken のハッシュ照合（`timingSafeEqual`）を通ったときだけ動く
- 幹事の Server Action は毎回トークンを照合し、操作対象がそのイベントのものかを SQL の条件でも確かめる
- `Referrer-Policy: no-referrer`
- /e /admin /created は noindex（meta と `X-Robots-Tag: noindex, nofollow, noarchive`）。`robots.txt` では塞がない（塞ぐと noindex が読まれないため）

## 開発

```bash
pnpm install
npx vercel env pull .env.local   # DATABASE_URL / DATABASE_URL_UNPOOLED
pnpm dev
```

スキーマを変えたとき：

```bash
pnpm db:generate   # drizzle/ に SQL を生成
pnpm db:migrate    # DATABASE_URL_UNPOOLED（直接接続）で適用
```

チェック：`pnpm lint && pnpm typecheck && pnpm build`

## 環境変数

値はリポジトリに書かない。Vercel の Environment Variables に設定する。

| 名前 | 用途 |
|---|---|
| `DATABASE_URL` / `DATABASE_URL_UNPOOLED` | Neon（Vercel の Neon 連携で自動設定） |
| `CRON_SECRET` | `/api/cron/purge` の認証。Vercel Cron が `Authorization: Bearer` で付けて呼ぶ。未設定なら常に 401 |
| `RATE_LIMIT_SALT` | レート制限で IP をハッシュするときのソルト |

## 自動削除

`vercel.json` の cron で毎日 1 回（03:00 JST ごろ）`/api/cron/purge` を呼ぶ。

- 締め切りから 90 日たったイベントを削除（締め切りがなければ `last_activity_at` から 90 日）。候補・回答は cascade で消える
- `last_activity_at` は回答の送信・編集・削除で更新する
- 24 時間より古い `rate_limits` の行も削除

## レート制限

外部サービスは使わず、Neon の `rate_limits` で数える（固定ウィンドウ）。IP は `x-forwarded-for` の先頭（なければ `x-real-ip`）を `sha256(IP + RATE_LIMIT_SALT)` にしてから使い、生の IP は保存しない。

| 操作 | 上限 |
|---|---|
| イベント作成 | IP ごとに 1時間 10回 |
| 回答の送信・更新 | IP × イベントごとに 10分 100回 |
| 幹事の操作 | IP ごとに 10分 60回 |

- 超えたときは「短時間に操作が集中しています。少し時間をおいてお試しください」と表示
- `RATE_LIMIT_SALT` が未設定のときは制限を行わない（ログにエラーを出す）
- 作成フォームにはおとり欄（画面外・`aria-hidden`・`tabindex=-1`）がある。入力されていたら、成功したように見せて保存しない

## E2E テスト

`e2e/` にある。本番ビルドを起動して、そこに対して実行する。テストは自分で作ったデータを最後に消す（DB は `.env.local` の `DATABASE_URL`）。

```bash
pnpm exec playwright install chromium   # 初回だけ
pnpm build
# サーバーとテストに同じ値を渡す（値はその場で作り、どこにも保存しない）
export CRON_SECRET=$(openssl rand -hex 24) RATE_LIMIT_SALT=$(openssl rand -hex 16)
pnpm start -p 3123 &

pnpm test:e2e          # 作成→回答→秘匿性→編集→幹事操作→締切→削除（PC=1 で PC 幅）
pnpm test:purge        # 自動削除（期限切れは消え、期間内は残る）
pnpm test:ratelimit    # レート制限（作成11回目の拒否など）とおとり欄
```

- `BASE` で対象を変えられる（例：`BASE=https://naisho.arti-lab.jp pnpm test:e2e`）。`test:ratelimit` と `test:purge` はローカル専用
- `test:ratelimit` は1時間あたりの作成上限を使い切るので、同じ IP から続けて作成できなくなる（ローカルでは `x-forwarded-for` を変えて実行している）
- 失敗すると、その時点の画面を `fail-*.png` に保存する
