import { prisma } from './prisma'

export enum AuditEvent {
  SCREENING_CREATED = 'SCREENING_CREATED',
  CONSENT_SENT = 'CONSENT_SENT',
  CONSENT_ACCEPTED = 'CONSENT_ACCEPTED',
  REPORT_UPLOADED = 'REPORT_UPLOADED',
  REPORT_FETCHED_MOCK = 'REPORT_FETCHED_MOCK',
  SUMMARY_COMPUTED = 'SUMMARY_COMPUTED',
  PDF_EXPORTED = 'PDF_EXPORTED'
}

export async function logAuditEvent(
  screeningId: string,
  event: AuditEvent,
  meta?: Record<string, any>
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