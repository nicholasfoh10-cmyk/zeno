import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { parsePdfToNormalized } from "@/lib/parsePdf";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const form = await req.formData();
  const screeningId = String(form.get("screeningId"));
  const file = form.get("file");

  if (!screeningId || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const normalized = await parsePdfToNormalized(buffer);
  const screening = await prisma.screening.findUnique({ where: { id: screeningId } });
  if (!screening) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.screening.update({
    where: { id: screening.id },
    data: { reportSource: "UPLOADED_PDF", reportUrl: file.name, reportJson: normalized, status: "REPORT_ATTACHED" },
  });

  await logAudit(screening.id, "REPORT_UPLOADED", { filename: file.name });

  return NextResponse.json(updated);
}
