import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { sendConsentEmail } from "@/lib/email";
import { randomBytes } from "crypto";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { applicantName, applicantEmail, propertyId, monthlyRent } = body;

    // Get or create landlord for this user
    let landlord = await prisma.landlord.findFirst({
      where: { userId: session.user.id },
    });

    if (!landlord) {
      landlord = await prisma.landlord.create({
        data: {
          userId: session.user.id,
        },
      });
    }

    // Generate consent token
    const consentToken = randomBytes(32).toString("hex");

    // Create screening
    const screening = await prisma.screening.create({
      data: {
        landlordId: landlord.id,
        propertyId: propertyId || null,
        applicantName,
        applicantEmail,
        consentToken,
        status: "PENDING_CONSENT",
      },
      include: {
        property: true,
      },
    });

    // Log audit event
    await logAudit(screening.id, "SCREENING_CREATED", {
      userId: session.user.id,
      applicantEmail,
    });

    // Send consent email
    const propertyAddress = screening.property
      ? `${screening.property.address1}, ${screening.property.city}, ${screening.property.state} ${screening.property.zip}`
      : "the property";

    await sendConsentEmail({
      applicantName,
      applicantEmail,
      landlordName: session.user.name || session.user.email || "The Landlord",
      propertyAddress,
      consentToken,
    });

    await logAudit(screening.id, "CONSENT_SENT", {
      userId: session.user.id,
      email: applicantEmail,
    });

    return NextResponse.json(screening);
  } catch (error) {
    console.error("Error creating screening:", error);
    return NextResponse.json(
      { error: "Failed to create screening" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const landlord = await prisma.landlord.findFirst({
      where: { userId: session.user.id },
    });

    if (!landlord) {
      return NextResponse.json([]);
    }

    const screenings = await prisma.screening.findMany({
      where: { landlordId: landlord.id },
      include: {
        property: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(screenings);
  } catch (error) {
    console.error("Error fetching screenings:", error);
    return NextResponse.json(
      { error: "Failed to fetch screenings" },
      { status: 500 }
    );
  }
}
