import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { computeSummary } from "@/lib/scoring";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { screeningId, mockId = "sample1" } = body;

    if (!screeningId) {
      return NextResponse.json(
        { error: "screeningId required" },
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

    // Fetch mock report
    const mockReportUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/mock-report?id=${mockId}`;
    const response = await fetch(mockReportUrl);

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch mock report" },
        { status: 500 }
      );
    }

    const reportJson = await response.json();

    // Compute summary (use monthly rent if available)
    const monthlyRent = screening.property?.zip ? 2000 : undefined; // TODO: Add rent to property model
    const summaryJson = computeSummary(reportJson, monthlyRent);

    // Update screening
    const updated = await prisma.screening.update({
      where: { id: screeningId },
      data: {
        reportSource: "MOCK_API",
        reportJson: reportJson as any,
        summaryJson: summaryJson as any,
        status: "SUMMARY_READY",
      },
    });

    // Log audit events
    await logAudit(screeningId, "REPORT_FETCHED_MOCK", {
      userId: session.user.id,
      mockId,
    });

    await logAudit(screeningId, "SUMMARY_COMPUTED", {
      userId: session.user.id,
      overall: summaryJson.overall,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error fetching mock report:", error);
    return NextResponse.json(
      { error: "Failed to fetch mock report" },
      { status: 500 }
    );
  }
}
