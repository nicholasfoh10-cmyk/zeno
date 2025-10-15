import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'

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
        property: true,
        landlord: {
          include: {
            user: true
          }
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!screening) {
      return NextResponse.json({ error: 'Screening not found' }, { status: 404 })
    }

    return NextResponse.json(screening)
  } catch (error) {
    console.error('Error fetching screening:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
