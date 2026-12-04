import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { DownloadIcon } from "@/components/icons";
import { getAdminData } from "@/lib/data/admin";
import { isAccepting } from "@/lib/data/participant";
import { formatDeadline, toDateTimeLocalValue } from "@/lib/format";
import { getOrigin } from "@/lib/origin";
import { tally } from "@/lib/tally";
import { Announcement } from "./Announcement";
import { CandidateEditor } from "./CandidateEditor";
import { DeleteEvent } from "./DeleteEvent";
import { ResponsesTable } from "./ResponsesTable";
import { SettingsEditor } from "./SettingsEditor";
import { ShareControls } from "./ShareControls";

export const metadata: Metadata = { title: "開封する（幹事）" };

export default async function AdminPage({ params }: PageProps<"/admin/[adminToken]">) {
  const { adminToken } = await params;
  const data = await getAdminData(adminToken);
  if (!data) notFound();

  const { event, candidates, responses, answerRows } = data;
  const n = responses.length;
  const rank = tally(candidates, answerRows);
  const accepting = isAccepting(event);
  const participantUrl = `${await getOrigin()}/e/${event.slug}`;
  const answerCountByCandidate = Object.fromEntries(
    rank.map((r) => [r.candidateId, r.o + r.t + r.x]),
  );

  return (
    <main className="page page-split">
      <SiteHeader admin />

      {/* スマホでは1列（左右の入れ物は display:contents になり order で並ぶ）、PCでは2カラム */}
      <div className="split split-admin">
        <div className="split-aside">
          <div className="max-lg:order-1">
          <div className="flex flex-col gap-2.5 pt-2">
            <h1 className="date m-0 text-[28px] leading-[1.45] tracking-[0.06em] break-words">{event.title}</h1>
            <div className="flex items-baseline gap-2">
              <span className="font-latin text-[44px] leading-none font-medium">{n}</span>
              <span className="text-[13px] text-ink-sub">通の封筒が届いています</span>
            </div>
            <p className="m-0 text-[12px] text-ink-muted">
              {event.deadlineAt ? `締切　${formatDeadline(event.deadlineAt)}` : "締切なし"}
              {"　"}
              <span className="text-ink-sub">{accepting ? "受付中" : "受付を締め切りました"}</span>
            </p>
          </div>
          </div>
          <div className="max-lg:order-2">
          <section className="flex flex-col" aria-labelledby="result-h">
            <h2 id="result-h" className="eyebrow mb-1 font-normal">
              RESULT
            </h2>
            {rank.map((r, i) => {
              const top = i === 0 && n > 0 && r.o > 0;
              return (
                <div key={r.candidateId} className="flex flex-col gap-2.5 border-b border-line py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`date text-[17px] break-words ${top ? "text-accent" : "text-ink"}`}>{r.label}</span>
                      {top && <span className="shrink-0 text-[10px] tracking-[0.16em] text-accent">最多</span>}
                    </div>
                    <span className="shrink-0 text-[12px] whitespace-nowrap text-ink-muted">
                      <span className="sr-only">行ける</span>
                      {`○ ${r.o}　`}
                      <span className="sr-only">たぶん</span>
                      {`△ ${r.t}　`}
                      <span className="sr-only">無理</span>
                      {`× ${r.x}`}
                    </span>
                  </div>
                  <div className="flex h-[3px] overflow-hidden rounded-sm bg-line" aria-hidden="true">
                    <div style={{ width: n ? `${(r.o / n) * 100}%` : 0 }} className={top ? "bg-accent" : "bg-ink"} />
                    <div style={{ width: n ? `${(r.t / n) * 100}%` : 0 }} className="bg-bar-sub" />
                  </div>
                </div>
              );
            })}
            {n === 0 && <p className="notice mt-4">まだ封筒は届いていません。参加者用URLを送りましょう。</p>}
          </section>
          </div>
          <div className="empty:hidden max-lg:order-3">
          {n > 0 && (
            <Announcement
              options={rank.map((r) => ({ id: r.candidateId, label: r.label, o: r.o }))}
            />
          )}
          </div>
          <div className="max-lg:order-5">
          <ShareControls adminToken={adminToken} accepting={accepting} title={event.title} participantUrl={participantUrl} />
          </div>
        </div>
        <div className="split-main">
          <div className="max-lg:order-4">
          <ResponsesTable
            adminToken={adminToken}
            candidates={candidates.map((c) => ({ id: c.id, label: c.label }))}
            responses={responses.map((r) => ({ id: r.id, name: r.name, comment: r.comment, answers: r.answers }))}
          />
          </div>
          <div className="max-lg:order-6">
          <section className="flex flex-col border-t border-line" aria-label="イベントの管理">
            <SettingsEditor
              adminToken={adminToken}
              title={event.title}
              memo={event.memo ?? ""}
              deadline={event.deadlineAt ? toDateTimeLocalValue(event.deadlineAt) : ""}
            />
            <CandidateEditor
              adminToken={adminToken}
              candidates={candidates.map((c) => ({ id: c.id, label: c.label, answered: answerCountByCandidate[c.id] ?? 0 }))}
            />
            <a
              href={`/admin/${adminToken}/csv`}
              download
              className="flex min-h-14 items-center justify-between border-b border-line text-[14px] text-ink no-underline"
            >
              出欠表をCSVでダウンロード
              <DownloadIcon size={18} stroke="var(--color-ink-sub)" />
            </a>
            <DeleteEvent adminToken={adminToken} title={event.title} />
          </section>
          </div>
        </div>
      </div>
    </main>
  );
}
