import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const { token, name, dob } = await request.json();
  const screening = await prisma.screening.findFirst({ where: { consentToken: token } });
  if (!screening) return NextResponse.json({ error: "Invalid token" }, { status: 400 });

  await prisma.screening.update({
    where: { id: screening.id },
    data: { status: "CONSENT_GRANTED", consentAt: new Date(), applicantName: name ?? screening.applicantName },
  });
  await logAudit(screening.id, "CONSENT_ACCEPTED", { name, dob, token });

  return NextResponse.json({ ok: true, id: screening.id });
}
