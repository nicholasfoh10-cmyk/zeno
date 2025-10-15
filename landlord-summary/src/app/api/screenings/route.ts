import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { sendConsentEmail } from '@/lib/email'
import { randomBytes } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { applicantName, applicantEmail, propertyId, rentAmount } = body

    if (!applicantName || !applicantEmail || !propertyId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get or create landlord
    let landlord = await prisma.landlord.findFirst({
      where: { userId: session.user.id }
    })

    if (!landlord) {
      landlord = await prisma.landlord.create({
        data: {
          userId: session.user.id
        }
      })
    }

    // Generate consent token
    const consentToken = randomBytes(32).toString('hex')

    // Create screening
    const screening = await prisma.screening.create({
      data: {
        landlordId: landlord.id,
        propertyId,
        applicantEmail,
        applicantName,
        rentAmount: rentAmount ? parseFloat(rentAmount) : null,
        consentToken
      },
      include: {
        property: true,
        landlord: {
          include: {
            user: true
          }
        }
      }
    })

    // Send consent email
    await sendConsentEmail(
      applicantEmail,
      applicantName,
      landlord.user.name || 'Landlord',
      consentToken
    )

    // Log audit event
    await prisma.auditLog.create({
      data: {
        screeningId: screening.id,
        event: 'SCREENING_CREATED',
        meta: {
          applicantEmail,
          applicantName,
          propertyId,
          rentAmount
        }
      }
    })

    return NextResponse.json(screening)
  } catch (error) {
    console.error('Error creating screening:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const landlord = await prisma.landlord.findFirst({
      where: { userId: session.user.id },
      include: {
        screenings: {
          include: {
            property: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!landlord) {
      return NextResponse.json([])
    }

    return NextResponse.json(landlord.screenings)
  } catch (error) {
    console.error('Error fetching screenings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
