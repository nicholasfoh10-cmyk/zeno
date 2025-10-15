import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { sendConsentEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  const body = await req.json();
  const { applicantName, applicantEmail, propertyId, rentMonthly, landlordId } = body;
  if (!applicantEmail || !applicantName || !landlordId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const consentToken = crypto.randomBytes(16).toString("hex");

  const screening = await prisma.screening.create({
    data: {
      landlordId,
      propertyId,
      applicantEmail,
      applicantName,
      rentMonthly: Number(rentMonthly || 0),
      consentToken,
    },
  });

  await logAudit(screening.id, "SCREENING_CREATED", { landlordId, propertyId });
  await logAudit(screening.id, "CONSENT_SENT", { to: applicantEmail });
  await sendConsentEmail({
    to: applicantEmail,
    applicantName,
    landlordName: "Landlord",
    token: consentToken,
  });

  return NextResponse.json(screening);
}
