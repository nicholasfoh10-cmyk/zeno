import { prisma } from "./db";

export async function logAudit(
  screeningId: string,
  event: string,
  meta?: Record<string, unknown>
) {
  return prisma.auditLog.create({
    data: { screeningId, event, meta },
  });
}
