import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const screening = await prisma.screening.findUnique({ where: { id: params.id }, include: { auditLogs: true, property: true } });
  if (!screening) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(screening);
}
