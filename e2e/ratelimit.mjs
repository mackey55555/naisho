// レート制限とおとり欄のテスト
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
// Chromium は Playwright の既定（`pnpm exec playwright install chromium` で入れる）。別の実行ファイルを使うときは CHROMIUM_PATH で指定
const LAUNCH = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
const BASE = process.env.BASE ?? "http://localhost:3123";
// サーバーと同じ RATE_LIMIT_SALT を渡すと、key の形と幹事操作の上限も確かめる
const SALT = process.env.RATE_LIMIT_SALT;
if (!SALT) console.warn("RATE_LIMIT_SALT が未設定です。サーバーも未設定なら制限がかからず失敗します");
const sql = neon(process.env.DATABASE_URL);
const R = Math.random().toString(36).slice(2, 7);
const MSG = "短時間に操作が集中しています。少し時間をおいてお試しください";
const ip = () => `198.51.100.${Math.floor(Math.random() * 250) + 1}`;
const b = await chromium.launch(LAUNCH);
const ok = (m) => console.log("  ✓ " + m);
const sha = (s) => createHash("sha256").update(s).digest("hex");

async function create(p, title) {
  await p.goto(BASE + "/");
  await p.getByLabel("イベント名").fill(title);
  await p.getByLabel(/候補日/).fill("1/15（金）");
  await p.getByRole("button", { name: "封筒をつくる" }).click();
  const err = p.getByText(MSG);
  return Promise.race([p.waitForURL("**/created/**").then(() => "created"), err.waitFor().then(() => "limited")]);
}

try {
  // 1. 作成：同じ IP から 10 回までは通り、11 回目は拒否
  const IP1 = ip();
  const ctx = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": `${IP1}, 10.0.0.1` } });
  const p = await ctx.newPage();
  for (let i = 1; i <= 10; i++) assert.equal(await create(p, `RLテスト${R} ${i}`), "created", `${i}回目`);
  assert.equal(await create(p, `RLテスト${R} 11`), "limited");
  const [{ n }] = await sql`select count(*)::int n from events where title like ${`RLテスト${R}%`}`;
  assert.equal(n, 10);
  ok("作成：10回までは成功、11回目はメッセージ付きで拒否（DBは10件）");

  // 別の IP からは作れる（x-forwarded-for の先頭で数えている）
  const ctx2 = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": `${ip()}, ${IP1}` } });
  const p2 = await ctx2.newPage();
  assert.equal(await create(p2, `RLテスト${R} 別IP`), "created");
  ok("x-forwarded-for の先頭が違えば別に数える");

  // DB には生の IP が残っていない
  const rows = await sql`select key from rate_limits where key like 'create:%'`;
  assert.ok(rows.every((r) => !r.key.includes(IP1) && !r.key.includes("198.51.100")));
  if (SALT) assert.ok(rows.some((r) => r.key === `create:${sha(IP1 + SALT)}`));
  ok("rate_limits の key は sha256(IP + RATE_LIMIT_SALT)。生の IP はない");

  // 2. おとり欄：入力があると成功画面を出すが保存しない
  const ctx3 = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip() } });
  const p3 = await ctx3.newPage();
  await p3.goto(BASE + "/");
  const hp = p3.locator('input[name="hp_extra_note"]');
  assert.equal(await hp.getAttribute("tabindex"), "-1");
  const box = await hp.boundingBox();
  assert.ok(box.x + box.width <= 0, "おとり欄が画面内にある");
  assert.equal(await p3.locator('[aria-hidden="true"]:has(input[name="hp_extra_note"])').count(), 1);
  await hp.evaluate((el) => { el.value = "http://spam.example"; });
  await p3.getByLabel("イベント名").fill(`RLテスト${R} おとり`);
  await p3.getByLabel(/候補日/).fill("1/15（金）");
  await p3.getByRole("button", { name: "封筒をつくる" }).click();
  await p3.waitForURL("**/created/**");
  await p3.getByText("幹事用URL（あなただけが持つ鍵）").waitFor();
  const [{ n: hpN }] = await sql`select count(*)::int n from events where title = ${`RLテスト${R} おとり`}`;
  assert.equal(hpN, 0);
  ok("おとり欄に入力があると、成功画面は出るが保存されない（画面外・aria-hidden・tabindex=-1）");

  // 3. 回答：IP×イベントで 100 回まで、101 回目は拒否（98 回分を数えた状態から 3 回送る）
  if (SALT) {
    const [ev] = await sql`select slug from events where title = ${`RLテスト${R} 1`}`;
    const respIp = ip();
    const win = 600000;
    const ws = new Date(Math.floor(Date.now() / win) * win);
    await sql`insert into rate_limits (key, window_start, count) values (${`respond:${sha(respIp + SALT)}:${ev.slug}`}, ${ws}, 98)`;
    const ctx4 = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": respIp } });
    const p4 = await ctx4.newPage();
    for (let i = 99; i <= 101; i++) {
      await p4.goto(`${BASE}/e/${ev.slug}`);
      await p4.getByLabel("お名前").fill(`rl${i}`);
      await p4.getByRole("radiogroup").first().getByLabel(/行ける$/).check();
      await p4.getByRole("button", { name: /封をし/ }).click();
      if (i <= 100) await p4.waitForURL("**/sealed");
      else await p4.getByText(MSG).waitFor();
    }
    // 同じ IP でも、別のイベントへの回答は別に数える
    const [ev2] = await sql`select slug from events where title = ${`RLテスト${R} 3`}`;
    await p4.goto(`${BASE}/e/${ev2.slug}`);
    await p4.getByLabel("お名前").fill("rl-other");
    await p4.getByRole("radiogroup").first().getByLabel(/行ける$/).check();
    await p4.getByRole("button", { name: /封をし/ }).click();
    await p4.waitForURL("**/sealed");
    ok("回答の送信・更新：100回までは通り、101回目は拒否。別のイベントは別に数える");
  }

  // 4. 幹事操作：60 回分を数えた状態で、61 回目が拒否される（カウンターを直接用意）
  if (SALT) {
    const adminIp = ip();
    const win = 600000;
    const ws = new Date(Math.floor(Date.now() / win) * win);
    await sql`insert into rate_limits (key, window_start, count) values (${`admin:${sha(adminIp + SALT)}`}, ${ws}, 60)`;
    // 幹事画面を開くには adminToken が要るので、テスト用に既知のトークンを入れたイベントを作る
    const tok = "RLadminTOKEN_" + R.padEnd(11, "x");
    await sql`update events set admin_token_hash = ${sha(tok)} where title = ${`RLテスト${R} 2`}`;
    const ctx5 = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": adminIp } });
    const p5 = await ctx5.newPage();
    await p5.goto(`${BASE}/admin/${tok}`);
    await p5.getByRole("button", { name: /受付を締め切る/ }).click();
    const dlg = p5.getByRole("dialog");
    if (await dlg.count()) await dlg.getByRole("button", { name: /締め切る/ }).click();
    await p5.getByText(MSG).waitFor();
    const [{ closed_at }] = await sql`select closed_at from events where title = ${`RLテスト${R} 2`}`;
    assert.equal(closed_at, null);
    ok("幹事操作：60回を超えると拒否され、変更されない");
  }
  console.log("RL PASSED");
} finally {
  await sql`delete from events where title like ${`RLテスト${R}%`}`;
  await b.close();
}
