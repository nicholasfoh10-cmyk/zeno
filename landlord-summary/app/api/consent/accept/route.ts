import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, name, dob } = body;

    if (!token) {
      return NextResponse.json({ error: "Token required" }, { status: 400 });
    }

    const screening = await prisma.screening.findUnique({
      where: { consentToken: token },
    });

    if (!screening) {
      return NextResponse.json(
        { error: "Invalid or expired consent token" },
        { status: 404 }
      );
    }

    if (screening.status !== "PENDING_CONSENT") {
      return NextResponse.json(
        { error: "Consent already processed" },
        { status: 400 }
      );
    }

    // Update screening with consent
    const updated = await prisma.screening.update({
      where: { id: screening.id },
      data: {
        status: "CONSENT_GRANTED",
        consentAt: new Date(),
      },
    });

    // Log audit event
    await logAudit(screening.id, "CONSENT_ACCEPTED", {
      applicantName: name,
      dob,
    });

    return NextResponse.json({
      success: true,
      screening: updated,
    });
  } catch (error) {
    console.error("Error accepting consent:", error);
    return NextResponse.json(
      { error: "Failed to accept consent" },
      { status: 500 }
    );
  }
}
