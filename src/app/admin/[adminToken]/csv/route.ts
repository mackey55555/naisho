import { getAdminData } from "@/lib/data/admin";
import { MARKS } from "@/lib/format";

/** Excel で数式として解釈されないようにし、必要ならダブルクォートで囲む */
function cell(value: string): string {
  let v = value;
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  if (/[",\r\n]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

export async function GET(_req: Request, ctx: RouteContext<"/admin/[adminToken]/csv">) {
  const { adminToken } = await ctx.params;
  const data = await getAdminData(adminToken);
  if (!data) return new Response("Not Found", { status: 404 });

  const header = ["名前", ...data.candidates.map((c) => c.label), "コメント"];
  const rows = data.responses.map((r) => [
    r.name,
    ...data.candidates.map((c) => {
      const v = r.answers[c.id];
      return v === undefined ? "" : MARKS[v].mark;
    }),
    r.comment ?? "",
  ]);
  const body = [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  // UTF-8 BOM 付き（Excel で開いても文字化けしないように）
  const csv = `﻿${body}\r\n`;

  const filename = `${data.event.title}_出欠表.csv`.replace(/[\\/:*?"<>|]/g, "_");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="naisho.csv"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
    },
  });
}
