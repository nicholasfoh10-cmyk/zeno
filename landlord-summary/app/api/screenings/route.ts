import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { sendConsentEmail } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json();
  const { applicantEmail, applicantName, landlordId, propertyId, rentAmount } = body;

  const screening = await prisma.screening.create({
    data: {
      landlordId,
      propertyId,
      applicantEmail,
      applicantName,
      status: "PENDING_CONSENT",
      summaryJson: null,
    },
  });

  const token = `${screening.id}-${Math.random().toString(36).slice(2, 10)}`;
  await prisma.screening.update({ where: { id: screening.id }, data: { consentToken: token } });
  await sendConsentEmail({ to: applicantEmail, token, applicantName, landlordName: "Landlord" });
  await logAudit(screening.id, "SCREENING_CREATED", { landlordId, propertyId, rentAmount });
  await logAudit(screening.id, "CONSENT_SENT", { token });

  return NextResponse.json({ id: screening.id, token });
}
