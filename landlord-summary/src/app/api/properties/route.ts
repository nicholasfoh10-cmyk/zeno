import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createPropertySchema = z.object({
  label: z.string().min(1),
  address1: z.string().min(1),
  address2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1)
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const propertyData = createPropertySchema.parse(body)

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

    // Create property
    const property = await prisma.property.create({
      data: {
        landlordId: landlord.id,
        ...propertyData
      }
    })

    return NextResponse.json({ property })
  } catch (error) {
    console.error('Error creating property:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}