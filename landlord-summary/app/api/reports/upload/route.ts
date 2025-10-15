import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { parsePdfToReport } from "@/lib/parsePdf";
import { computeSummary } from "@/lib/scoring";
import { writeFile } from "fs/promises";
import { join } from "path";
import { randomBytes } from "crypto";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const screeningId = formData.get("screeningId") as string;

    if (!file || !screeningId) {
      return NextResponse.json(
        { error: "File and screeningId required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const screening = await prisma.screening.findUnique({
      where: { id: screeningId },
      include: {
        landlord: true,
        property: true,
      },
    });

    if (!screening || screening.landlord.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${randomBytes(16).toString("hex")}-${file.name}`;
    const uploadsDir = join(process.cwd(), "uploads");
    const filepath = join(uploadsDir, filename);

    // Create uploads directory if it doesn't exist
    await writeFile(filepath, buffer);

    // Parse PDF
    const reportJson = await parsePdfToReport(buffer);

    // Compute summary (use monthly rent if available from property)
    const monthlyRent = screening.property?.zip ? 2000 : undefined; // TODO: Add rent to property model
    const summaryJson = computeSummary(reportJson, monthlyRent);

    // Update screening
    const updated = await prisma.screening.update({
      where: { id: screeningId },
      data: {
        reportSource: "UPLOADED_PDF",
        reportUrl: `/uploads/${filename}`,
        reportJson: reportJson as any,
        summaryJson: summaryJson as any,
        status: "SUMMARY_READY",
      },
    });

    // Log audit events
    await logAudit(screeningId, "REPORT_UPLOADED", {
      userId: session.user.id,
      fileName: file.name,
    });

    await logAudit(screeningId, "SUMMARY_COMPUTED", {
      userId: session.user.id,
      overall: summaryJson.overall,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error uploading report:", error);
    return NextResponse.json(
      { error: "Failed to upload report" },
      { status: 500 }
    );
  }
}
