import { prisma } from './prisma'

export type AuditEvent = 
  | 'SCREENING_CREATED'
  | 'CONSENT_SENT'
  | 'CONSENT_ACCEPTED'
  | 'REPORT_UPLOADED'
  | 'REPORT_FETCHED_MOCK'
  | 'SUMMARY_COMPUTED'
  | 'PDF_EXPORTED'

export interface AuditMeta {
  userId?: string
  ip?: string
  fileName?: string
  mockId?: string
  [key: string]: any
}

export async function logAuditEvent(
  screeningId: string,
  event: AuditEvent,
  meta?: AuditMeta
) {
  try {
    await prisma.auditLog.create({
      data: {
        screeningId,
        event,
        meta: meta || {}
      }
    })
  } catch (error) {
    console.error('Failed to log audit event:', error)
  }
}

export async function getAuditLogs(screeningId: string) {
  return await prisma.auditLog.findMany({
    where: { screeningId },
    orderBy: { createdAt: 'desc' }
  })
}
