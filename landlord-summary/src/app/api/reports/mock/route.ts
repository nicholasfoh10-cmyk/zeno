import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { computeSummary } from '@/lib/scoring'
import { logAuditEvent, AuditEvent } from '@/lib/audit'
import { z } from 'zod'

const mockReportSchema = z.object({
  screeningId: z.string(),
  mockId: z.string().default('sample1')
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { screeningId, mockId } = mockReportSchema.parse(body)

    // Verify screening belongs to user
    const screening = await prisma.screening.findFirst({
      where: {
        id: screeningId,
        landlord: {
          user: { email: session.user.email }
        },
        status: 'CONSENT_GRANTED'
      }
    })

    if (!screening) {
      return NextResponse.json({ error: 'Screening not found or consent not granted' }, { status: 404 })
    }

    // Fetch mock report
    const mockReportResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/mock-report?id=${mockId}`)
    if (!mockReportResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch mock report' }, { status: 500 })
    }

    const reportJson = await mockReportResponse.json()

    // Compute summary
    const summaryJson = computeSummary(reportJson)

    // Update screening
    const updatedScreening = await prisma.screening.update({
      where: { id: screeningId },
      data: {
        reportSource: 'MOCK_API',
        reportJson: reportJson as any,
        summaryJson: summaryJson as any,
        status: 'SUMMARY_READY'
      }
    })

    // Log audit events
    await logAuditEvent(screeningId, AuditEvent.REPORT_FETCHED_MOCK, {
      mockId,
      userId: session.user.email
    })

    await logAuditEvent(screeningId, AuditEvent.SUMMARY_COMPUTED, {
      overall: summaryJson.overall
    })

    return NextResponse.json({ 
      success: true, 
      screening: updatedScreening 
    })
  } catch (error) {
    console.error('Error fetching mock report:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}