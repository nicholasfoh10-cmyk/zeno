import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, name, dob } = body

    if (!token || !name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Find screening by consent token
    const screening = await prisma.screening.findFirst({
      where: {
        consentToken: token,
        status: 'PENDING_CONSENT'
      },
      include: {
        landlord: {
          include: {
            user: true
          }
        }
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
        applicantName: name // Update with the name from consent
      }
    })

    // Log audit event
    await prisma.auditLog.create({
      data: {
        screeningId: screening.id,
        event: 'CONSENT_ACCEPTED',
        meta: {
          name,
          dob,
          ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
        }
      }
    })

    return NextResponse.json({ success: true, screening: updatedScreening })
  } catch (error) {
    console.error('Error accepting consent:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
