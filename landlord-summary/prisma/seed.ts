import { PrismaClient } from '@prisma/client'
import { randomBytes } from 'crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test Landlord',
    },
  })

  // Create landlord
  const landlord = await prisma.landlord.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
    },
  })

  // Create test properties
  const property1 = await prisma.property.upsert({
    where: { id: 'prop1' },
    update: {},
    create: {
      id: 'prop1',
      landlordId: landlord.id,
      label: '123 Main St',
      address1: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zip: '94102',
    },
  })

  const property2 = await prisma.property.upsert({
    where: { id: 'prop2' },
    update: {},
    create: {
      id: 'prop2',
      landlordId: landlord.id,
      label: '456 Oak Ave',
      address1: '456 Oak Avenue',
      city: 'Oakland',
      state: 'CA',
      zip: '94601',
    },
  })

  // Create test screening
  const screening = await prisma.screening.upsert({
    where: { id: 'test-screening-1' },
    update: {},
    create: {
      id: 'test-screening-1',
      landlordId: landlord.id,
      propertyId: property1.id,
      applicantEmail: 'applicant@example.com',
      applicantName: 'John Doe',
      rentAmount: 2500,
      status: 'PENDING_CONSENT',
      consentToken: randomBytes(32).toString('hex'),
    },
  })

  // Create audit log
  await prisma.auditLog.create({
    data: {
      screeningId: screening.id,
      event: 'SCREENING_CREATED',
      meta: {
        applicantEmail: 'applicant@example.com',
        applicantName: 'John Doe',
        propertyId: property1.id,
        rentAmount: 2500,
      },
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('Test user:', user.email)
  console.log('Test screening:', screening.id)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
