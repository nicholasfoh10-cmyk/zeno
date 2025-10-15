import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildSummaryPdf } from "@/lib/pdf";
import { logAudit } from "@/lib/audit";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const s = await prisma.screening.findUnique({ where: { id: params.id }, include: { property: true } });
  if (!s || !s.summaryJson) return NextResponse.json({ error: "No summary" }, { status: 400 });

  const buffer = await buildSummaryPdf({
    applicantName: s.applicantName,
    propertyLabel: s.property?.label || undefined,
    date: new Date().toISOString().slice(0, 10),
    overall: (s.summaryJson as any).overall,
    sections: (s.summaryJson as any).sections,
  });

  await logAudit(s.id, "PDF_EXPORTED", {});

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=summary-${s.id}.pdf`,
    },
  });
}
