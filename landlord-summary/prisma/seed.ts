import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: "landlord@example.com" },
    update: {},
    create: {
      email: "landlord@example.com",
      name: "Test Landlord",
      emailVerified: new Date(),
    },
  });

  console.log("✅ Created user:", user.email);

  // Create landlord
  let landlord = await prisma.landlord.findFirst({
    where: { userId: user.id },
  });

  if (!landlord) {
    landlord = await prisma.landlord.create({
      data: {
        userId: user.id,
      },
    });
  }

  console.log("✅ Created landlord");

  // Create property
  const property = await prisma.property.upsert({
    where: { id: "seed-property-1" },
    update: {},
    create: {
      id: "seed-property-1",
      landlordId: landlord.id,
      label: "123 Main St Apartment",
      address1: "123 Main Street",
      address2: "Apt 4B",
      city: "Brooklyn",
      state: "NY",
      zip: "11201",
    },
  });

  console.log("✅ Created property:", property.label);

  // Create screening in PENDING_CONSENT
  const screening1 = await prisma.screening.create({
    data: {
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: "John Pending",
      applicantEmail: "john.pending@example.com",
      status: "PENDING_CONSENT",
      consentToken: randomBytes(32).toString("hex"),
    },
  });

  await prisma.auditLog.create({
    data: {
      screeningId: screening1.id,
      event: "SCREENING_CREATED",
      meta: { userId: user.id },
    },
  });

  await prisma.auditLog.create({
    data: {
      screeningId: screening1.id,
      event: "CONSENT_SENT",
      meta: { email: screening1.applicantEmail },
    },
  });

  console.log("✅ Created screening (PENDING_CONSENT):", screening1.applicantName);

  // Create screening with CONSENT_GRANTED
  const screening2 = await prisma.screening.create({
    data: {
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: "Jane Consented",
      applicantEmail: "jane.consented@example.com",
      status: "CONSENT_GRANTED",
      consentToken: randomBytes(32).toString("hex"),
      consentAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      screeningId: screening2.id,
      event: "SCREENING_CREATED",
      meta: { userId: user.id },
    },
  });

  await prisma.auditLog.create({
    data: {
      screeningId: screening2.id,
      event: "CONSENT_SENT",
      meta: { email: screening2.applicantEmail },
    },
  });

  await prisma.auditLog.create({
    data: {
      screeningId: screening2.id,
      event: "CONSENT_ACCEPTED",
      meta: { applicantName: screening2.applicantName },
    },
  });

  console.log("✅ Created screening (CONSENT_GRANTED):", screening2.applicantName);

  // Create screening with completed summary (all green)
  const mockReport1 = {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: {
      score: 720,
      delinquencies: 0,
      publicRecords: 0,
      totalDebt: 5200,
      utilizationPct: 22,
    },
    criminal: { recordsFound: 0, recent: [] },
    evictions: { recordsFound: 0, items: [] },
    employment: {
      verified: true,
      employer: "ABC Corp",
      incomeMonthly: 5500,
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "All available records searched.",
    },
  };

  const summary1 = {
    overall: "GREEN",
    sections: {
      identity: {
        status: "GREEN",
        explanation: "Identity verified. Name, DOB match SSN trace",
      },
      credit: {
        status: "GREEN",
        explanation:
          "Credit score 720 with no delinquencies. Strong credit history.",
      },
      criminal: {
        status: "GREEN",
        explanation:
          "No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally.",
      },
      evictions: {
        status: "GREEN",
        explanation: "No eviction records found in searched jurisdictions.",
      },
      employment: {
        status: "GREEN",
        explanation:
          "Employment verified. Estimated monthly income $5,500. That covers about 2.8x the listed rent.",
      },
    },
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice.",
      "Use adverse action notices if you decline an applicant based on report findings.",
    ],
  };

  const screening3 = await prisma.screening.create({
    data: {
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: "Alice Green",
      applicantEmail: "alice.green@example.com",
      status: "SUMMARY_READY",
      consentToken: randomBytes(32).toString("hex"),
      consentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      reportSource: "MOCK_API",
      reportJson: mockReport1 as any,
      summaryJson: summary1 as any,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        screeningId: screening3.id,
        event: "SCREENING_CREATED",
        meta: { userId: user.id },
      },
      {
        screeningId: screening3.id,
        event: "CONSENT_SENT",
        meta: { email: screening3.applicantEmail },
      },
      {
        screeningId: screening3.id,
        event: "CONSENT_ACCEPTED",
        meta: { applicantName: screening3.applicantName },
      },
      {
        screeningId: screening3.id,
        event: "REPORT_FETCHED_MOCK",
        meta: { mockId: "sample1" },
      },
      {
        screeningId: screening3.id,
        event: "SUMMARY_COMPUTED",
        meta: { overall: "GREEN" },
      },
    ],
  });

  console.log("✅ Created screening (SUMMARY_READY - GREEN):", screening3.applicantName);

  // Create screening with issues (red/yellow)
  const mockReport2 = {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: {
      score: 640,
      delinquencies: 1,
      publicRecords: 0,
      totalDebt: 8200,
      utilizationPct: 38,
    },
    criminal: { recordsFound: 0, recent: [] },
    evictions: {
      recordsFound: 1,
      items: [
        {
          date: "2019-04-12",
          jurisdiction: "Queens, NY",
          caseNo: "EV-2019-332",
        },
      ],
    },
    employment: {
      verified: true,
      employer: "XYZ Inc",
      incomeMonthly: 4700,
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "Some county records may be delayed",
    },
  };

  const summary2 = {
    overall: "RED",
    sections: {
      identity: {
        status: "GREEN",
        explanation: "Identity verified. Name, DOB match SSN trace",
      },
      credit: {
        status: "YELLOW",
        explanation:
          "Credit score 640 with 1 past-due account(s). Overall credit looks fair for on-time payments.",
      },
      criminal: {
        status: "GREEN",
        explanation:
          "No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally.",
      },
      evictions: {
        status: "RED",
        explanation: "1 eviction record(s) found. Most recent: Queens, NY on 2019-04-12.",
      },
      employment: {
        status: "GREEN",
        explanation:
          "Employment verified. Estimated monthly income $4,700. That covers about 2.4x the listed rent.",
      },
    },
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice.",
      "Use adverse action notices if you decline an applicant based on report findings.",
    ],
  };

  const screening4 = await prisma.screening.create({
    data: {
      landlordId: landlord.id,
      propertyId: property.id,
      applicantName: "Bob Issues",
      applicantEmail: "bob.issues@example.com",
      status: "SUMMARY_READY",
      consentToken: randomBytes(32).toString("hex"),
      consentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      reportSource: "MOCK_API",
      reportJson: mockReport2 as any,
      summaryJson: summary2 as any,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        screeningId: screening4.id,
        event: "SCREENING_CREATED",
        meta: { userId: user.id },
      },
      {
        screeningId: screening4.id,
        event: "CONSENT_SENT",
        meta: { email: screening4.applicantEmail },
      },
      {
        screeningId: screening4.id,
        event: "CONSENT_ACCEPTED",
        meta: { applicantName: screening4.applicantName },
      },
      {
        screeningId: screening4.id,
        event: "REPORT_FETCHED_MOCK",
        meta: { mockId: "sample2" },
      },
      {
        screeningId: screening4.id,
        event: "SUMMARY_COMPUTED",
        meta: { overall: "RED" },
      },
    ],
  });

  console.log("✅ Created screening (SUMMARY_READY - RED):", screening4.applicantName);

  console.log("\n🎉 Seed completed successfully!");
  console.log("\nTest User Credentials:");
  console.log("  Email: landlord@example.com");
  console.log("\nCreated Screenings:");
  console.log("  1. John Pending - PENDING_CONSENT");
  console.log("  2. Jane Consented - CONSENT_GRANTED");
  console.log("  3. Alice Green - SUMMARY_READY (GREEN)");
  console.log("  4. Bob Issues - SUMMARY_READY (RED)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
