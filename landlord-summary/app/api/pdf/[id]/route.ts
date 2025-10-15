import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { renderSummaryPdf } from "@/lib/pdf";
import { logAudit } from "@/lib/audit";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const screening = await prisma.screening.findUnique({ where: { id: params.id } });
  if (!screening || !screening.summaryJson) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const pdfBuffer = await renderSummaryPdf({
    applicantName: screening.applicantName,
    property: screening.propertyId || undefined,
    date: new Date().toISOString().slice(0, 10),
    summary: screening.summaryJson as any,
  });

  await logAudit(screening.id, "PDF_EXPORTED", {});

  return new Response(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=summary-${params.id}.pdf`,
    },
  });
}
