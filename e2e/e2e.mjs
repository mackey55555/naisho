// naisho E2E: 作成 → 回答 → 秘匿性 → 編集 → 幹事操作 → 締切 → 削除
import { chromium } from "playwright";
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const BASE = process.env.BASE ?? "http://localhost:3123";
const sql = neon(process.env.DATABASE_URL);
const sha = (s) => createHash("sha256").update(s).digest("hex");
// Chromium は Playwright の既定（`pnpm exec playwright install chromium` で入れる）。別の実行ファイルを使うときは CHROMIUM_PATH で指定
const LAUNCH = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};

const R = Math.random().toString(36).slice(2, 7);
const A_NAME = `Alice${R}`, A_COMMENT = `alicecomment${R}`;
const B_NAME = `Bob${R}`, B_COMMENT = `bobcomment${R}`;
const TITLE = `E2Eテスト${R}`;

let passed = 0;
const counts = (t) => { const m = t.replace(/\s|行ける|たぶん|無理/g, "").match(/○(\d+)△(\d+)×(\d+)/); return m ? m.slice(1).join(",") : t; };
const ok = (msg) => { passed++; console.log("  ✓", msg); };

const browser = await chromium.launch(LAUNCH);
// 実行ごとに別の IP として扱わせる（レート制限の数え方を他の実行と分ける。ローカルの next start は x-forwarded-for をそのまま使う）
const RUN_IP = `203.0.113.${Math.floor(Math.random() * 250) + 1}, 10.0.0.1`;
const mobile = {
  ...(process.env.PC
    ? { viewport: { width: 1440, height: 900 } }
    : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
  locale: "ja-JP",
  extraHTTPHeaders: { "x-forwarded-for": RUN_IP },
};

/** そのコンテキストで受け取った全レスポンス本文（HTML・RSCペイロード・アクション応答）を記録する */
function recordBodies(ctx) {
  const bodies = [];
  ctx.on("response", async (res) => {
    try {
      const ct = res.headers()["content-type"] ?? "";
      if (/text|json|x-component|javascript/.test(ct) || ct === "") bodies.push({ url: res.url(), body: await res.text() });
    } catch {}
  });
  return bodies;
}

async function answer(page, name, comment, marks /* e.g. ["行ける","たぶん","無理"] */) {
  await page.getByLabel("お名前").fill(name);
  const groups = page.getByRole("radiogroup");
  const n = await groups.count();
  for (let i = 0; i < n; i++) {
    const g = groups.nth(i);
    const label = await g.getAttribute("aria-label");
    await g.getByLabel(`${label} ${marks[i]}`).check();
  }
  await page.getByLabel(/ひとこと/).fill(comment);
}

try {
  // ---------- 1. 作成 ----------
  console.log("1. イベント作成");
  const admin = await browser.newContext(mobile);
  const ap = await admin.newPage();
  const t0 = Date.now();
  await ap.goto(BASE + "/");
  assert.equal(await ap.locator('meta[name="robots"]').count(), 0);
  ok("トップは noindex なし");
  assert.equal(await ap.locator("section[aria-labelledby=features] li").count(), 3);
  assert.equal(await ap.locator("section[aria-labelledby=howto] li").count(), 3);
  const faqs = ap.locator("section[aria-labelledby=faq] details");
  assert.equal(await faqs.count(), 5);
  const lds = await Promise.all((await ap.locator('script[type="application/ld+json"]').all()).map(async (l) => JSON.parse(await l.textContent())));
  const ld = lds.find((d) => d["@type"] === "FAQPage");
  const graph = lds.find((d) => d["@graph"])["@graph"];
  assert.equal(graph.find((g) => g["@type"] === "WebSite").name, "ナイショ");
  assert.equal(graph.find((g) => g["@type"] === "WebApplication").offers.price, "0");
  assert.equal(await ap.locator("h1").count(), 1);
  assert.equal(await ap.locator("h1").innerText(), "回答が他の人に見えない日程調整");
  assert.equal(ld["@type"], "FAQPage");
  assert.equal(ld.mainEntity.length, 5);
  assert.equal(ld.mainEntity[1].name, await faqs.nth(1).locator("summary").innerText());
  const foot = ap.locator("footer");
  assert.equal(await foot.getByRole("link", { name: "利用規約" }).getAttribute("href"), "/terms");
  assert.equal(await foot.getByRole("link", { name: "プライバシーポリシー" }).getAttribute("href"), "/privacy");
  await foot.getByText("運営：Arti").waitFor();
  const arti = foot.getByRole("link", { name: "Arti" });
  assert.equal(await arti.getAttribute("href"), "https://arti-lab.jp");
  assert.equal(await arti.getAttribute("target"), "_blank");
  assert.match(await arti.getAttribute("rel"), /noopener/);
  ok("トップの h1・特長3・使い方3・FAQ5（JSON-LD一致）・WebSite/WebApplication・フッター");
  for (const [path, must] of [
    ["/privacy", ["Arti（槇原 瑛）", "a.makihara@arti-lab.jp", "ハッシュ", "第三者に提供しません", "広告", "90日", "削除の依頼", "改定", "2026年12月5日"]],
    ["/terms", ["無料", "なりすます", "過度な負荷", "スパム", "削除することがあります", "現状のまま", "故意または重大な過失", "改定", "日本法", "岡山地方裁判所", "2026年12月5日"]],
  ]) {
    const r = await ap.request.get(BASE + path);
    assert.equal(r.status(), 200, path);
    assert.equal(r.headers()["x-robots-tag"], undefined, path);
    const html = await r.text();
    assert.doesNotMatch(html, /<meta name="robots"/, path);
    for (const w of must) assert.ok(html.includes(w), `${path} に「${w}」がない`);
  }
  ok("利用規約・プライバシーポリシー（必要な項目・インデックス可）");
  for (const slug of ["nomikai", "private-answers", "workplace", "dousoukai", "circle"]) {
    const r = await ap.request.get(`${BASE}/guide/${slug}`);
    assert.equal(r.status(), 200, slug);
    assert.equal(r.headers()["x-robots-tag"], undefined, slug);
    const html = await r.text();
    assert.doesNotMatch(html, /<meta name="robots"/, slug);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, slug);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://naisho.arti-lab.jp/guide/${slug}"/>`), slug);
    assert.match(html, /"@type":"Article"/, slug);
    assert.match(html, /"@type":"BreadcrumbList"/, slug);
  }
  assert.equal((await ap.request.get(`${BASE}/guide`)).status(), 200);
  assert.equal(await ap.locator("section[aria-labelledby=guides] a").count(), 5);
  ok("ガイド（一覧と5ページ）：インデックス可・h1・canonical・Article/パンくず、トップからリンク");
  await ap.getByLabel("イベント名").fill(TITLE);
  // カレンダーから1件入れる → テキストエリアに追記される
  // カレンダーは最初から開いている
  await ap.getByRole("button", { name: "カレンダーを閉じる" }).waitFor();
  await ap.getByRole("button", { name: "次の月" }).click();
  await ap.getByRole("group").getByRole("button").filter({ hasText: /^15$/ }).click();
  const fromCal = await ap.getByLabel(/候補日/).inputValue();
  assert.match(fromCal, /^\d{1,2}\/15（[日月火水木金土]）$/);
  ok(`カレンダー入力：${fromCal}`);
  await ap.getByLabel(/候補日/).fill("12/17（木）\n\n12/18（金）19:00〜\n12/19（土）\n");
  await ap.getByRole("button", { name: "封筒をつくる" }).click();
  await ap.getByRole("heading", { name: "封筒ができました" }).waitFor();
  const path = new URL(ap.url()).pathname;
  assert.match(path, /^\/created\/[A-Za-z0-9_-]{10}$/);
  const slug = path.split("/")[2];
  ok(`作成完了画面のURLにトークンなし：${path}`);
  const urls = await ap.locator("span[title]").evaluateAll((els) => els.map((e) => e.getAttribute("title")));
  const participantUrl = urls.find((u) => u.includes("/e/"));
  const adminUrl = urls.find((u) => u.includes("/admin/"));
  assert.ok(participantUrl && adminUrl);
  const adminToken = adminUrl.split("/admin/")[1];
  assert.match(adminToken, /^[A-Za-z0-9_-]{24}$/);
  const line = await ap.getByRole("link", { name: "LINEで送る" }).getAttribute("href");
  assert.ok(line.startsWith("https://line.me/R/share?text=") && decodeURIComponent(line).includes(participantUrl));
  ok("LINE 共有リンク");

  const [ev] = await sql`select * from events where slug = ${slug}`;
  assert.equal(ev.admin_token_hash, sha(adminToken));
  assert.ok(!JSON.stringify(ev).includes(adminToken));
  const activity = async () => (await sql`select last_activity_at from events where id = ${ev.id}`)[0].last_activity_at.getTime();
  let lastAct = await activity();
  const bumped = async (what) => {
    const t = await activity();
    assert.ok(t > lastAct, `${what}で last_activity_at が更新されていない`);
    lastAct = t;
  };

  const cands = await sql`select label from candidates where event_id = ${ev.id} order by sort_order`;
  assert.deepEqual(cands.map((c) => c.label), ["12/17（木）", "12/18（金）19:00〜", "12/19（土）"]);
  ok("DBには adminToken のハッシュだけ。空行は無視され候補3件");

  // ---------- 2. 回答（A） ----------
  console.log("2. 参加者Aが回答");
  const ctxA = await browser.newContext(mobile);
  const pa = await ctxA.newPage();
  await pa.goto(participantUrl);
  await pa.getByText("回答は幹事にだけ届きます。ほかの参加者には見えません。").waitFor();
  const submitA = pa.getByRole("button", { name: "封をして送る" });
  await pa.getByLabel("お名前").fill(A_NAME);
  assert.equal(await submitA.isDisabled(), true);
  ok("全候補を選ぶまで送信できない");
  await answer(pa, A_NAME, A_COMMENT, ["行ける", "行ける", "無理"]);
  await submitA.click();
  await pa.waitForURL(`**/e/${slug}/sealed`);
  await pa.getByRole("heading", { name: "封をしました" }).waitFor();
  const copy = await pa.locator("dl").innerText();
  assert.match(copy, /12\/17（木）\s*○ 行ける/);
  assert.match(copy, /12\/19（土）\s*× 無理/);
  const editUrlA = await pa.locator("span[title*='/edit/']").getAttribute("title");
  const editTokenA = editUrlA.split("/edit/")[1];
  const cookieA = (await ctxA.cookies()).find((c) => c.name === `r_${slug}`);
  assert.equal(cookieA.value, editTokenA);
  assert.equal(cookieA.httpOnly, true);
  assert.ok(cookieA.expires * 1000 - Date.now() > 89 * 86400e3);
  const [ra] = await sql`select edit_token_hash from responses where event_id = ${ev.id} and name = ${A_NAME}`;
  assert.equal(ra.edit_token_hash, sha(editTokenA));
  assert.equal(await pa.getByRole("link", { name: "日程調整をつくる" }).getAttribute("href"), "/");
  ok("送信完了：控え・編集用URL・httpOnly Cookie(90日)・DBはハッシュのみ・次はナイショでの導線");
  await bumped("回答の送信");
  console.log(`   （作成〜回答の操作時間 ${((Date.now() - t0) / 1000).toFixed(1)}s, 自動操作）`);

  // ---------- 3. 秘匿性（B） ----------
  console.log("3. 参加者Bには他人の回答が一切届かない");
  const ctxB = await browser.newContext(mobile);
  const bodiesB = recordBodies(ctxB);
  const pb = await ctxB.newPage();
  await pb.goto(participantUrl);
  await answer(pb, B_NAME, B_COMMENT, ["たぶん", "行ける", "行ける"]);
  await pb.getByRole("button", { name: "封をして送る" }).click();
  await pb.waitForURL(`**/e/${slug}/sealed`);
  await pb.goto(participantUrl); // 再訪（自分の回答が入った編集フォーム）
  await pb.getByText("前回の回答が入っています").waitFor();
  assert.equal(await pb.getByLabel("お名前").inputValue(), B_NAME);
  // RSC ペイロードも直接取得して調べる
  const rsc = await pb.evaluate(async (u) => (await fetch(u, { headers: { RSC: "1" } })).text(), participantUrl);
  bodiesB.push({ url: "rsc", body: rsc });
  const leaks = bodiesB.filter((b) => b.body.includes(A_NAME) || b.body.includes(A_COMMENT));
  assert.equal(leaks.length, 0, `Aの回答が漏れている: ${leaks.map((l) => l.url).join(", ")}`);
  for (const b of bodiesB) {
    assert.ok(!/通の封筒|回答人数|\bresponses\b/.test(b.body) || b.url.endsWith(".js"), `集計らしき文字列: ${b.url}`);
  }
  ok(`Bが受け取った ${bodiesB.length} 件のレスポンス（HTML/RSC/アクション応答）にAの名前・コメントなし`);
  const pageTextB = await pb.locator("main").innerText();
  assert.ok(!/\d+\s*(人|通)/.test(pageTextB));
  ok("参加者画面に人数の表示なし");

  // A の再訪でも B は見えない
  const bodiesA = recordBodies(ctxA);
  await pa.goto(participantUrl);
  assert.equal(await pa.getByLabel("お名前").inputValue(), A_NAME);
  assert.equal(await pa.getByLabel("12/19（土） 無理").isChecked(), true);
  assert.equal(bodiesA.filter((b) => b.body.includes(B_NAME) || b.body.includes(B_COMMENT)).length, 0);
  ok("Aの再訪：自分の回答が入った編集フォーム、Bは見えない");

  // ---------- 4. 別端末から編集用URLで編集 ----------
  console.log("4. 別端末から編集用URL");
  const ctxC = await browser.newContext(mobile);
  const pc = await ctxC.newPage();
  await pc.goto(editUrlA);
  assert.equal(await pc.getByLabel("お名前").inputValue(), A_NAME);
  await pc.getByLabel("12/19（土） たぶん").check();
  await pc.getByRole("button", { name: "封をし直して送る" }).click();
  await pc.waitForURL(`**/e/${slug}/sealed`);
  const cookieC = (await ctxC.cookies()).find((c) => c.name === `r_${slug}`);
  assert.equal(cookieC?.value, editTokenA);
  const [{ n: nResp }] = await sql`select count(*)::int as n from responses where event_id = ${ev.id}`;
  assert.equal(nResp, 2);
  ok("編集用URLで編集でき、Cookieも再セット。回答は増えず2件のまま");
  await bumped("回答の編集");
  const bad = await pc.goto(`${BASE}/e/${slug}/edit/${"x".repeat(24)}`);
  assert.equal(bad.status(), 404);
  ok("不正な editToken は 404");

  // ---------- 5. 幹事画面 ----------
  console.log("5. 幹事画面");
  // A: ○○△  B: △○○  →  12/18 ○2, 12/19 ○1△1, 12/17 ○1△1
  await ap.goto(adminUrl);
  await ap.getByText("通の封筒が届いています").waitFor();
  const resultRows = await ap.locator("section[aria-labelledby=result-h] > div").allInnerTexts();
  assert.match(resultRows[0], /12\/18（金）19:00〜\s*最多/);
  assert.equal(counts(resultRows[0]), "2,0,0");
  assert.match(resultRows[1], /12\/17（木）/); // ○1△1 同数 → 候補の順番
  assert.match(resultRows[2], /12\/19（土）/);
  ok("集計と並び順（○→△→候補順）、1位に「最多」");
  const announce = await ap.locator("section[aria-labelledby=announce-h] p[aria-live]").innerText();
  assert.equal(announce, "12/18（金）19:00〜に決定しました。\n参加できる人：2人");
  assert.ok(!announce.includes(A_NAME) && !announce.includes(B_NAME));
  await ap.locator("section[aria-labelledby=announce-h] select").selectOption({ label: "12/19（土）（○ 1）" });
  assert.match(await ap.locator("section[aria-labelledby=announce-h] p[aria-live]").innerText(), /^12\/19（土）に決定しました。\n参加できる人：1人$/);
  ok("告知テキストは日付と人数だけ。候補を選び直すと変わる");
  const details = ap.locator("details", { hasText: "全員の回答（2人）" });
  assert.equal(await details.evaluate((d) => d.open), true);
  const table = await details.locator("table").innerText();
  assert.ok(table.includes(A_NAME) && table.includes(B_COMMENT));
  ok("出欠表は初期状態で開いていて、全員の回答が見える");

  // CSV
  const csvRes = await ap.request.get(`${BASE}/admin/${adminToken}/csv`);
  const buf = Buffer.from(await csvRes.body());
  assert.deepEqual([...buf.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const csv = buf.toString("utf8").slice(1);
  assert.match(csv.split("\r\n")[0], /^名前,12\/17（木）,12\/18（金）19:00〜,12\/19（土）,コメント$/);
  assert.ok(csv.includes(`${A_NAME},○,○,△,${A_COMMENT}`));
  ok("CSV：UTF-8 BOM付き、列は名前・候補日・コメント");

  // 候補追加 → 既存回答は未回答扱い
  const candDetails = ap.locator("details", { hasText: "候補日を追加・削除する" });
  await candDetails.locator("summary").click();
  await candDetails.getByLabel(/追加する候補日/).fill("12/23（水）");
  await candDetails.getByRole("button", { name: "候補日を追加する" }).click();
  await candDetails.getByText("1件追加しました").waitFor();
  const newRow = ap.locator("section[aria-labelledby=result-h] > div", { hasText: "12/23（水）" });
  assert.equal(counts(await newRow.innerText()), "0,0,0");
  ok("追加した候補は既存の回答者には未回答（どれにも数えない）");
  await pa.goto(participantUrl);
  assert.equal(await pa.getByLabel("12/23（水） 行ける").isChecked(), false);
  assert.equal(await pa.getByRole("button", { name: "封をし直して送る" }).isDisabled(), true);
  ok("参加者の編集フォームでは追加候補が未選択で、選ぶまで送信できない");

  // 回答のある候補を削除（確認ダイアログ）
  await ap.goto(adminUrl);
  await candDetails.locator("summary").click();
  await candDetails.getByRole("button", { name: "12/17（木）を削除" }).click();
  await ap.getByText("この候補への回答も消えます（2人分）").waitFor();
  await ap.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await ap.getByRole("dialog").waitFor({ state: "hidden" });
  await ap.waitForFunction(() => !document.querySelector("section[aria-labelledby=result-h]")?.textContent?.includes("12/17（木）"));
  const [{ n: nAns }] = await sql`select count(*)::int as n from answers a join candidates c on c.id=a.candidate_id where c.event_id=${ev.id}`;
  assert.equal(nAns, 4);
  ok("回答のある候補の削除は確認つき。その回答も消え、集計が追従");

  // 設定の編集
  const setDetails = ap.locator("details", { hasText: "イベント名・ルール・締切を変える" });
  await setDetails.locator("summary").click();
  await setDetails.getByLabel("イベント名").fill(TITLE + "改");
  await setDetails.getByRole("button", { name: "保存する" }).click();
  await setDetails.getByText("保存しました").waitFor();
  await ap.getByRole("heading", { level: 1, name: TITLE + "改" }).waitFor();
  ok("イベント名の編集");

  // ---------- 6. 締切 ----------
  console.log("6. 受付の締め切り（画面とサーバーの両方）");
  await pb.goto(participantUrl); // Bはフォームを開いたまま
  await ap.getByRole("button", { name: "受付を締め切る" }).click();
  await ap.getByRole("dialog").getByRole("button", { name: "締め切る" }).click();
  await ap.getByRole("button", { name: "受付を再開する" }).waitFor();
  await pb.getByLabel("12/23（水） 無理").check();
  await pb.getByRole("button", { name: "封をし直して送る" }).click();
  await pb.getByRole("alert").filter({ hasText: "回答を締め切りました" }).waitFor();
  ok("締切後に送信するとサーバー側で拒否");
  await pb.goto(participantUrl);
  await pb.getByText("回答を締め切りました").waitFor();
  assert.equal(await pb.getByLabel("お名前").count(), 0);
  ok("締切後はフォームが出ない");
  // 締切日時が過ぎたケース
  await sql`update events set closed_at = null, deadline_at = now() - interval '1 minute' where id = ${ev.id}`;
  await pb.goto(participantUrl);
  await pb.getByText("回答を締め切りました").waitFor();
  ok("締切日時を過ぎるとフォームが出ない");
  await ap.goto(adminUrl);
  await ap.getByRole("button", { name: "受付を再開する" }).click();
  await ap.getByRole("button", { name: "受付を締め切る" }).waitFor();
  await pb.goto(participantUrl);
  await pb.getByLabel("お名前").waitFor();
  ok("再開すると過ぎた締切も外れて回答できる");

  // ---------- 7. 回答の削除 / 不正アクセス / イベント削除 ----------
  console.log("7. 削除と不正アクセス");
  const det2 = ap.locator("details", { hasText: "全員の回答（" });
  await det2.getByRole("button", { name: `${B_NAME}さんの回答を削除` }).click();
  await ap.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await ap.getByText("全員の回答（1人）").waitFor();
  ok("回答の削除（確認ダイアログ）");
  await bumped("回答の削除");
  ok("last_activity_at は回答の送信・編集・削除で更新");
  await pb.goto(participantUrl);
  assert.equal(await pb.getByLabel("お名前").inputValue(), "");
  ok("削除された人が再訪すると新しいフォーム");

  const bad2 = await ap.request.get(`${BASE}/admin/${"y".repeat(24)}`);
  assert.equal(bad2.status(), 404);
  const bad3 = await ap.request.get(`${BASE}/admin/${"y".repeat(24)}/csv`);
  assert.equal(bad3.status(), 404);
  ok("不正な adminToken は 404（画面・CSV）");

  const head = await ap.request.get(participantUrl);
  assert.equal(head.headers()["referrer-policy"], "no-referrer");
  const slugNow = new URL(participantUrl).pathname.split("/")[2];
  for (const u of [participantUrl, adminUrl, `${BASE}/created/${slugNow}`]) {
    const r = await ap.request.get(u);
    assert.equal(r.headers()["x-robots-tag"], "noindex, nofollow, noarchive", u);
    const html = await r.text();
    assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive"\/>/, u);
    const ogt = html.match(/<meta property="og:title" content="([^"]*)"/)[1];
    if (u === participantUrl) assert.match(ogt, new RegExp(`^「${TITLE}[^」]*」の日程調整 — ナイショ$`));
    else assert.ok(!ogt.includes(TITLE), `og:title にイベント名: ${u}`);
    assert.ok(!new RegExp(`${A_NAME}|${B_NAME}`).test(html.match(/<head>[\s\S]*?<\/head>/)[0]), "head に回答者名");
  }
  const top = await ap.request.get(`${BASE}/`);
  assert.equal(top.headers()["x-robots-tag"], undefined);
  const robots = await (await ap.request.get(`${BASE}/robots.txt`)).text();
  assert.match(robots, /Allow: \//);
  assert.doesNotMatch(robots, /Disallow/);
  assert.match(robots, /Sitemap: https:\/\/naisho\.arti-lab\.jp\/sitemap\.xml/);
  const sm = await (await ap.request.get(`${BASE}/sitemap.xml`)).text();
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.deepEqual(locs, ["/", "/guide", "/guide/nomikai", "/guide/private-answers", "/guide/workplace", "/guide/dousoukai", "/guide/circle", "/terms", "/privacy"]);
  assert.ok(!locs.some((l) => /^\/(e|admin|created)\//.test(l)));
  ok("Referrer-Policy / X-Robots-Tag（/e /admin /created のみ）/ robots.txt / sitemap / OGP");

  await ap.goto(adminUrl);
  await ap.getByRole("button", { name: "このイベントを削除する" }).click();
  const dlg = ap.getByRole("dialog");
  const delBtn = dlg.getByRole("button", { name: "削除する" });
  assert.equal(await delBtn.isDisabled(), true);
  await dlg.getByRole("textbox").fill(TITLE + "改");
  await delBtn.click();
  await ap.waitForURL(`${BASE}/?deleted=1`);
  const left = await sql`select (select count(*) from events where id=${ev.id})::int e, (select count(*) from responses where event_id=${ev.id})::int r, (select count(*) from candidates where event_id=${ev.id})::int c`;
  assert.deepEqual(left[0], { e: 0, r: 0, c: 0 });
  const gone = await pa.goto(participantUrl);
  assert.equal(gone.status(), 404);
  ok("イベント名の入力で削除。回答・候補もすべて消え、URLは404");

  console.log(`\nALL PASSED (${passed})`);
} catch (e) {
  console.error("\nFAILED after", passed, "checks:", e.message.split("\n").slice(0, 8).join("\n"));
  for (const [i, c] of browser.contexts().entries()) for (const [j, p] of c.pages().entries()) await p.screenshot({ path: `fail-${i}-${j}.png`, fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally {
  await sql`delete from events where title like ${"E2Eテスト" + R + "%"}`;
  await browser.close();
}
