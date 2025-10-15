import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const { token, name, dob } = await req.json();
  if (!token || !name || !dob) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const screening = await prisma.screening.findFirst({ where: { consentToken: token } });
  if (!screening) return NextResponse.json({ error: "Invalid token" }, { status: 404 });

  await prisma.screening.update({
    where: { id: screening.id },
    data: { consentAt: new Date(), status: "CONSENT_GRANTED", consentToken: null },
  });
  await logAudit(screening.id, "CONSENT_ACCEPTED", { name, dob });

  return NextResponse.json({ ok: true });
}
