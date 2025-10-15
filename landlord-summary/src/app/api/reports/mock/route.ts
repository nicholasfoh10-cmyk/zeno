import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { generateSummary } from '@/lib/scoring'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { screeningId, mockId } = body

    if (!screeningId || !mockId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify screening belongs to user
    const screening = await prisma.screening.findFirst({
      where: {
        id: screeningId,
        landlord: {
          userId: session.user.id
        }
      }
    })

    if (!screening) {
      return NextResponse.json({ error: 'Screening not found' }, { status: 404 })
    }

    // Fetch mock report
    const mockResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/mock-report?id=${mockId}`)
    if (!mockResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch mock report' }, { status: 400 })
    }

    const reportJson = await mockResponse.json()

    // Generate summary
    const summary = generateSummary(reportJson, screening.rentAmount || undefined)

    // Update screening
    const updatedScreening = await prisma.screening.update({
      where: { id: screeningId },
      data: {
        status: 'SUMMARY_READY',
        reportSource: 'MOCK_API',
        reportJson,
        summaryJson: summary
      }
    })

    // Log audit event
    await prisma.auditLog.create({
      data: {
        screeningId,
        event: 'REPORT_FETCHED_MOCK',
        meta: {
          mockId,
          reportJson
        }
      }
    })

    return NextResponse.json(updatedScreening)
  } catch (error) {
    console.error('Error fetching mock report:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
