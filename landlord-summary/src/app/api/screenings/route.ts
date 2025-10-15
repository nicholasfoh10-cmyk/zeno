import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendConsentEmail } from '@/lib/email'
import { logAuditEvent, AuditEvent } from '@/lib/audit'
import { z } from 'zod'
import crypto from 'crypto'

const createScreeningSchema = z.object({
  applicantName: z.string().min(1),
  applicantEmail: z.string().email(),
  propertyId: z.string().optional(),
  rentAmount: z.number().positive().optional()
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { applicantName, applicantEmail, propertyId, rentAmount } = createScreeningSchema.parse(body)

    // Get or create landlord
    let landlord = await prisma.landlord.findFirst({
      where: { user: { email: session.user.email } }
    })

    if (!landlord) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      })
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
      }

      landlord = await prisma.landlord.create({
        data: { userId: user.id }
      })
    }

    // Generate consent token
    const consentToken = crypto.randomBytes(32).toString('hex')

    // Create screening
    const screening = await prisma.screening.create({
      data: {
        landlordId: landlord.id,
        propertyId,
        applicantName,
        applicantEmail,
        consentToken,
        status: 'PENDING_CONSENT'
      },
      include: {
        property: true,
        landlord: {
          include: { user: true }
        }
      }
    })

    // Log audit event
    await logAuditEvent(screening.id, AuditEvent.SCREENING_CREATED, {
      applicantEmail,
      propertyId,
      rentAmount
    })

    // Send consent email
    await sendConsentEmail(
      applicantEmail,
      applicantName,
      session.user.name || session.user.email || 'Landlord',
      consentToken
    )

    await logAuditEvent(screening.id, AuditEvent.CONSENT_SENT, {
      email: applicantEmail
    })

    return NextResponse.json({ screening })
  } catch (error) {
    console.error('Error creating screening:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const screenings = await prisma.screening.findMany({
      where: {
        landlord: {
          user: { email: session.user.email }
        }
      },
      include: {
        property: true,
        auditLogs: {
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ screenings })
  } catch (error) {
    console.error('Error fetching screenings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}