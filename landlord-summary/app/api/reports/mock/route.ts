import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeSummary } from "@/lib/summarize";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const { screeningId, mockId, rentAmount } = await request.json();
  const res = await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/mock-report?id=${encodeURIComponent(mockId || "sample1")}`);
  const reportJson = await res.json();

  const screening = await prisma.screening.update({
    where: { id: screeningId },
    data: { reportSource: "MOCK_API", reportJson, status: "REPORT_ATTACHED" },
  });
  await logAudit(screeningId, "REPORT_FETCHED_MOCK", { mockId });

  const summaryJson = computeSummary(reportJson, { rentAmount });
  await prisma.screening.update({ where: { id: screeningId }, data: { summaryJson, status: "SUMMARY_READY" } });
  await logAudit(screeningId, "SUMMARY_COMPUTED", {});

  return NextResponse.json({ ok: true });
}
