import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { generateSummaryPDF } from "@/lib/pdf-export";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const screening = await prisma.screening.findUnique({
      where: { id: params.id },
      include: {
        property: true,
        landlord: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!screening) {
      return NextResponse.json(
        { error: "Screening not found" },
        { status: 404 }
      );
    }

    // Verify ownership
    if (screening.landlord.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!screening.summaryJson) {
      return NextResponse.json(
        { error: "Summary not available" },
        { status: 400 }
      );
    }

    const propertyAddress = screening.property
      ? `${screening.property.address1}, ${screening.property.city}, ${screening.property.state} ${screening.property.zip}`
      : "Not specified";

    const reportDate =
      (screening.reportJson as any)?.meta?.reportDate ||
      new Date().toISOString().split("T")[0];

    // Generate PDF
    const pdfBuffer = await generateSummaryPDF({
      applicantName: screening.applicantName,
      propertyAddress,
      reportDate,
      summary: screening.summaryJson as any,
      auditTimestamps: {
        consentAt: screening.consentAt?.toISOString(),
        reportAttachedAt: screening.updatedAt?.toISOString(),
        summaryComputedAt: screening.updatedAt?.toISOString(),
      },
    });

    // Log audit event
    await logAudit(screening.id, "PDF_EXPORTED", {
      userId: session.user.id,
    });

    // Return PDF
    return new NextResponse(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="screening-${screening.applicantName.replace(/\s/g, "-")}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
