import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { logAuditEvent, AuditEvent } from '@/lib/audit'
import { z } from 'zod'

const acceptConsentSchema = z.object({
  token: z.string(),
  name: z.string().min(1),
  dob: z.string() // Could validate date format
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, name, dob } = acceptConsentSchema.parse(body)

    // Find screening by consent token
    const screening = await prisma.screening.findFirst({
      where: {
        consentToken: token,
        status: 'PENDING_CONSENT'
      }
    })

    if (!screening) {
      return NextResponse.json({ error: 'Invalid or expired consent token' }, { status: 404 })
    }

    // Update screening with consent
    const updatedScreening = await prisma.screening.update({
      where: { id: screening.id },
      data: {
        status: 'CONSENT_GRANTED',
        consentAt: new Date(),
        consentToken: null // Clear the token after use
      }
    })

    // Log audit event
    await logAuditEvent(screening.id, AuditEvent.CONSENT_ACCEPTED, {
      name,
      dob,
      ip: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json({ 
      success: true, 
      screening: updatedScreening 
    })
  } catch (error) {
    console.error('Error accepting consent:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}