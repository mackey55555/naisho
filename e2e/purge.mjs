// 自動削除のテスト：過去日付のイベントが消え、期間内のものは残る。cascade も確認
import assert from "node:assert/strict";
import { neon } from "@neondatabase/serverless";
import { randomUUID, createHash } from "node:crypto";
const sql = neon(process.env.DATABASE_URL);
const BASE = process.env.BASE ?? "http://localhost:3123";
// サーバーと同じ CRON_SECRET を環境変数で渡す（値はリポジトリに書かない）
const SECRET = process.env.CRON_SECRET;
if (!SECRET) throw new Error("CRON_SECRET を設定して実行してください");
const R = Math.random().toString(36).slice(2, 7);
const day = 864e5, now = Date.now();
const cases = [
  // [名前, 締め切り(日前、負=未来, null=なし), 最後の動き(日前), 消えるべきか]
  ["締切91日前", 91, 1, true],
  ["締切89日前", 89, 100, false],
  ["締切なし・最終91日前", null, 91, true],
  ["締切なし・最終89日前", null, 89, false],
  ["締切は未来・最終100日前", -10, 100, false],
];
const ids = {};
try {
  for (const [name, dl, act] of cases) {
    const ev = randomUUID(), cid = randomUUID(), rid = randomUUID();
    ids[name] = { ev, cid, rid };
    const deadline = dl === null ? null : new Date(now - dl * day);
    await sql`insert into events (id, slug, title, admin_token_hash, deadline_at, created_at, last_activity_at)
      values (${ev}, ${("pg" + R + Math.random().toString(36).slice(2)).slice(0, 10)}, ${`PURGEテスト${R} ${name}`},
              ${createHash("sha256").update(randomUUID()).digest("hex")}, ${deadline}, ${new Date(now - 200 * day)}, ${new Date(now - act * day)})`;
    await sql`insert into candidates (id, event_id, label, sort_order) values (${cid}, ${ev}, ${"1/1（金）"}, 0)`;
    await sql`insert into responses (id, event_id, name, edit_token_hash) values (${rid}, ${ev}, ${"x"}, ${"h" + rid})`;
    await sql`insert into answers (response_id, candidate_id, value) values (${rid}, ${cid}, 2)`;
  }
  const rk = `test:${R}`;
  await sql`insert into rate_limits (key, window_start, count) values (${rk}, ${new Date(now - 25 * 36e5)}, 3), (${rk}, ${new Date(now - 60e3)}, 1)`;
  const mine = await sql`select count(*)::int n from events where title = 'テスト予定'`;

  const unauth = await fetch(`${BASE}/api/cron/purge`, { headers: { authorization: "Bearer nope" } });
  assert.equal(unauth.status, 401);
  const res = await fetch(`${BASE}/api/cron/purge`, { headers: { authorization: `Bearer ${SECRET}` } });
  assert.equal(res.status, 200);
  console.log("response", await res.json());

  for (const [name, , , gone] of cases) {
    const { ev, cid, rid } = ids[name];
    const [e] = await sql`select count(*)::int n from events where id = ${ev}`;
    const [c] = await sql`select count(*)::int n from candidates where id = ${cid}`;
    const [r] = await sql`select count(*)::int n from responses where id = ${rid}`;
    const [a] = await sql`select count(*)::int n from answers where response_id = ${rid}`;
    assert.deepEqual([e.n, c.n, r.n, a.n], gone ? [0, 0, 0, 0] : [1, 1, 1, 1], name);
    console.log(`  ✓ ${name}: ${gone ? "削除（候補・回答も）" : "残る"}`);
  }
  const rl = await sql`select window_start from rate_limits where key = ${rk}`;
  assert.equal(rl.length, 1);
  console.log("  ✓ rate_limits：25時間前の行は削除、1分前の行は残る");
  const mine2 = await sql`select count(*)::int n from events where title = 'テスト予定'`;
  assert.equal(mine2[0].n, mine[0].n);
  console.log("  ✓ 既存のイベント「テスト予定」は残っている");
  console.log("PURGE PASSED");
} finally {
  await sql`delete from events where title like ${`PURGEテスト${R}%`}`;
  await sql`delete from rate_limits where key = ${`test:${R}`}`;
}
