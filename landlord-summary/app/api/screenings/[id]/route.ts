import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { logAudit, getAuditLog } from "@/lib/audit";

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

    // Verify user owns this screening
    if (screening.landlord.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Log view event
    await logAudit(screening.id, "SCREENING_VIEWED", {
      userId: session.user.id,
    });

    // Get audit log
    const auditLogs = await getAuditLog(screening.id);

    return NextResponse.json({
      ...screening,
      auditLogs,
    });
  } catch (error) {
    console.error("Error fetching screening:", error);
    return NextResponse.json(
      { error: "Failed to fetch screening" },
      { status: 500 }
    );
  }
}
