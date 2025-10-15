import { prisma } from "./db";

export type AuditEvent =
  | "SCREENING_CREATED"
  | "CONSENT_SENT"
  | "CONSENT_ACCEPTED"
  | "REPORT_UPLOADED"
  | "REPORT_FETCHED_MOCK"
  | "SUMMARY_COMPUTED"
  | "PDF_EXPORTED"
  | "SCREENING_VIEWED";

export interface AuditMetadata {
  userId?: string;
  ip?: string;
  fileName?: string;
  mockId?: string;
  [key: string]: any;
}

export async function logAudit(
  screeningId: string,
  event: AuditEvent,
  meta?: AuditMetadata
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      screeningId,
      event,
      meta: meta || {},
    },
  });
}

export async function getAuditLog(screeningId: string) {
  return await prisma.auditLog.findMany({
    where: { screeningId },
    orderBy: { createdAt: "desc" },
  });
}
