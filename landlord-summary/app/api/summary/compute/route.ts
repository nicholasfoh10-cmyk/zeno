import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeSummary } from "@/lib/summarize";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const { screeningId, rentAmount } = await request.json();
  const s = await prisma.screening.findUnique({ where: { id: screeningId } });
  if (!s || !s.reportJson) return NextResponse.json({ error: "No report" }, { status: 400 });
  const summaryJson = computeSummary(s.reportJson as any, { rentAmount });
  await prisma.screening.update({ where: { id: screeningId }, data: { summaryJson, status: "SUMMARY_READY" } });
  await logAudit(screeningId, "SUMMARY_COMPUTED", {});
  return NextResponse.json({ ok: true });
}
