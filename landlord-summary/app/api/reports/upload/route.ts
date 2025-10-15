import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveFile } from "@/lib/storage";
import { parsePdfToNormalized } from "@/lib/parsePdf";
import { computeSummary } from "@/lib/summarize";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const screeningId = String(formData.get("screeningId"));
  const rentAmount = Number(formData.get("rentAmount") || 0);

  if (!(file instanceof File)) return NextResponse.json({ error: "Missing file" }, { status: 400 });

  const filename = `${screeningId}-${Date.now()}.pdf`;
  const path = await saveFile(file, filename);

  await prisma.screening.update({ where: { id: screeningId }, data: { reportUrl: path, reportSource: "UPLOADED_PDF", status: "REPORT_ATTACHED" } });
  await logAudit(screeningId, "REPORT_UPLOADED", { filename });

  const arrayBuffer = await file.arrayBuffer();
  const normalized = await parsePdfToNormalized(Buffer.from(arrayBuffer));
  const summaryJson = computeSummary(normalized, { rentAmount });

  await prisma.screening.update({ where: { id: screeningId }, data: { reportJson: normalized as any, summaryJson, status: "SUMMARY_READY" } });
  await logAudit(screeningId, "SUMMARY_COMPUTED", {});

  return NextResponse.json({ ok: true });
}
