import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateScreeningPDF } from '@/lib/pdf'
import { logAuditEvent, AuditEvent } from '@/lib/audit'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get screening with summary
    const screening = await prisma.screening.findFirst({
      where: {
        id: params.id,
        landlord: {
          user: { email: session.user.email }
        },
        status: 'SUMMARY_READY'
      },
      include: {
        property: true,
        landlord: {
          include: { user: true }
        }
      }
    })

    if (!screening || !screening.summaryJson) {
      return NextResponse.json({ error: 'Screening not found or summary not ready' }, { status: 404 })
    }

    // Generate PDF
    const propertyAddress = screening.property 
      ? `${screening.property.address1}, ${screening.property.city}, ${screening.property.state}`
      : undefined

    const pdfBuffer = await generateScreeningPDF(
      screening.applicantName,
      screening.summaryJson as any,
      propertyAddress,
      screening.landlord.user.name || screening.landlord.user.email || 'Landlord'
    )

    // Log audit event
    await logAuditEvent(screening.id, AuditEvent.PDF_EXPORTED, {
      userId: session.user.email,
      fileName: `screening-summary-${screening.applicantName.replace(/\s+/g, '-')}.pdf`
    })

    // Return PDF
    return new NextResponse(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="screening-summary-${screening.applicantName.replace(/\s+/g, '-')}.pdf"`
      }
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}