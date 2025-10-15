import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { buildSummary } from "@/lib/summarize";

export async function POST(req: Request) {
  const { screeningId, mockId } = await req.json();
  const screening = await prisma.screening.findUnique({ where: { id: screeningId } });
  if (!screening) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = new URL("/api/mock-report", process.env.NEXTAUTH_URL || "http://localhost:3000");
  if (mockId) url.searchParams.set("id", mockId);
  const res = await fetch(url.toString());
  const reportJson = await res.json();

  const summaryJson = buildSummary(reportJson, { rentMonthly: screening.rentMonthly });

  const updated = await prisma.screening.update({
    where: { id: screening.id },
    data: { reportSource: "MOCK_API", reportJson, summaryJson, status: "SUMMARY_READY" },
  });

  await logAudit(screening.id, "REPORT_FETCHED_MOCK", { mockId: mockId || "sample1" });
  await logAudit(screening.id, "SUMMARY_COMPUTED", {});

  return NextResponse.json(updated);
}
