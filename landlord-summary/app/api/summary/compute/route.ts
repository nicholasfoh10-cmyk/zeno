import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildSummary } from "@/lib/summarize";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const { screeningId } = await req.json();
  const screening = await prisma.screening.findUnique({ where: { id: screeningId } });
  if (!screening) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!screening.reportJson) return NextResponse.json({ error: "No report" }, { status: 400 });

  const summaryJson = buildSummary(screening.reportJson as any, { rentMonthly: screening.rentMonthly });
  const updated = await prisma.screening.update({ where: { id: screening.id }, data: { summaryJson, status: "SUMMARY_READY" } });
  await logAudit(screening.id, "SUMMARY_COMPUTED", {});
  return NextResponse.json(updated);
}
