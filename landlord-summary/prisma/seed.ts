import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create test user
  const testUser = await prisma.user.upsert({
    where: { email: 'landlord@example.com' },
    update: {},
    create: {
      email: 'landlord@example.com',
      name: 'Test Landlord',
    },
  })

  console.log('👤 Created test user:', testUser.email)

  // Create landlord
  let landlord = await prisma.landlord.findFirst({
    where: { userId: testUser.id }
  })
  
  if (!landlord) {
    landlord = await prisma.landlord.create({
      data: {
        userId: testUser.id,
      },
    })
  }

  console.log('🏠 Created landlord')

  // Create test property
  const property = await prisma.property.upsert({
    where: { id: 'test-property-1' },
    update: {},
    create: {
      id: 'test-property-1',
      landlordId: landlord.id,
      label: 'Main Street Apartment',
      address1: '123 Main Street, Apt 2B',
      city: 'New York',
      state: 'NY',
      zip: '10001',
    },
  })

  console.log('🏢 Created test property:', property.label)

  // Create test screening in pending consent state
  const consentToken = crypto.randomBytes(32).toString('hex')
  const pendingScreening = await prisma.screening.upsert({
    where: { id: 'test-screening-pending' },
    update: {},
    create: {
      id: 'test-screening-pending',
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: 'John Doe',
      applicantEmail: 'john.doe@example.com',
      status: 'PENDING_CONSENT',
      consentToken,
    },
  })

  console.log('📋 Created pending screening for:', pendingScreening.applicantName)

  // Create audit log for pending screening
  await prisma.auditLog.create({
    data: {
      screeningId: pendingScreening.id,
      event: 'SCREENING_CREATED',
      meta: {
        applicantEmail: pendingScreening.applicantEmail,
        propertyId: property.id,
      },
    },
  })

  await prisma.auditLog.create({
    data: {
      screeningId: pendingScreening.id,
      event: 'CONSENT_SENT',
      meta: {
        email: pendingScreening.applicantEmail,
      },
    },
  })

  // Create completed screening with summary
  const completedScreening = await prisma.screening.upsert({
    where: { id: 'test-screening-complete' },
    update: {},
    create: {
      id: 'test-screening-complete',
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: 'Jane Smith',
      applicantEmail: 'jane.smith@example.com',
      status: 'SUMMARY_READY',
      consentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      reportSource: 'MOCK_API',
      reportJson: {
        identity: { verified: true, notes: "Name, DOB match SSN trace" },
        credit: {
          score: 640,
          delinquencies: 1,
          publicRecords: 0,
          totalDebt: 8200,
          utilizationPct: 38
        },
        criminal: {
          recordsFound: 0,
          recent: []
        },
        evictions: {
          recordsFound: 1,
          items: [
            { date: "2019-04-12", jurisdiction: "Queens, NY", caseNo: "EV-2019-332" }
          ]
        },
        employment: {
          verified: true,
          employer: "ABC Corp",
          incomeMonthly: 4700
        },
        meta: {
          reportDate: "2025-10-15",
          jurisdictionsSearched: ["NY State", "National"],
          coverageNotes: "Some county records may be delayed"
        }
      },
      summaryJson: {
        overall: "YELLOW",
        sections: {
          identity: {"status": "GREEN", "explanation": "Identity verified. Name and DOB match SSN trace."},
          credit: {"status": "YELLOW", "explanation": "Credit score 640 with 1 past-due account(s). Generally acceptable credit."},
          criminal: {"status": "GREEN", "explanation": "No recent criminal records found in searched databases."},
          evictions: {"status": "RED", "explanation": "1 eviction record(s) found. Most recent: Queens, NY on 2019-04-12."},
          employment: {"status": "GREEN", "explanation": "Employment verified. Reported income suggests good affordability (1.9x rent)."}
        },
        notes: [
          "Coverage can vary by county. Some records may not be included.",
          "This summary is informational and not legal advice."
        ]
      }
    },
  })

  console.log('✅ Created completed screening for:', completedScreening.applicantName)

  // Create audit logs for completed screening
  const auditEvents = [
    { event: 'SCREENING_CREATED', meta: { applicantEmail: completedScreening.applicantEmail } },
    { event: 'CONSENT_SENT', meta: { email: completedScreening.applicantEmail } },
    { event: 'CONSENT_ACCEPTED', meta: { name: completedScreening.applicantName } },
    { event: 'REPORT_FETCHED_MOCK', meta: { mockId: 'sample1' } },
    { event: 'SUMMARY_COMPUTED', meta: { overall: 'YELLOW' } },
  ]

  for (const [index, auditData] of auditEvents.entries()) {
    await prisma.auditLog.create({
      data: {
        screeningId: completedScreening.id,
        event: auditData.event,
        meta: auditData.meta,
        createdAt: new Date(Date.now() - (auditEvents.length - index) * 60 * 60 * 1000), // Spread over hours
      },
    })
  }

  console.log('📊 Created audit logs')

  // Create a second property
  const property2 = await prisma.property.create({
    data: {
      landlordId: landlord.id,
      label: 'Oak Avenue Duplex',
      address1: '456 Oak Avenue',
      city: 'Brooklyn',
      state: 'NY',
      zip: '11201',
    },
  })

  console.log('🏢 Created second property:', property2.label)

  console.log('✨ Seed completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })