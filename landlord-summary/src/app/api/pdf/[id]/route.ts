import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { createSummaryPdf } from '@/lib/pdf'
import { renderToStream } from '@react-pdf/renderer'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const screening = await prisma.screening.findFirst({
      where: {
        id: params.id,
        landlord: {
          userId: session.user.id
        }
      },
      include: {
        property: true
      }
    })

    if (!screening || !screening.summaryJson) {
      return NextResponse.json({ error: 'Screening or summary not found' }, { status: 404 })
    }

    const propertyAddress = screening.property 
      ? `${screening.property.address1}, ${screening.property.city}, ${screening.property.state} ${screening.property.zip}`
      : 'No property specified'

    const pdfDocument = createSummaryPdf(
      screening.applicantName,
      propertyAddress,
      screening.rentAmount || 0,
      screening.summaryJson as any,
      screening.createdAt.toISOString().split('T')[0]
    )

    const stream = await renderToStream(pdfDocument)

    // Log audit event
    await prisma.auditLog.create({
      data: {
        screeningId: screening.id,
        event: 'PDF_EXPORTED',
        meta: {
          ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
        }
      }
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="tenant-summary-${screening.applicantName.replace(/\s+/g, '-').toLowerCase()}.pdf"`
      }
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
