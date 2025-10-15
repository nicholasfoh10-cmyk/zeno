import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Upsert test user
  const user = await prisma.user.upsert({
    where: { email: "test.landlord@example.com" },
    update: {},
    create: {
      email: "test.landlord@example.com",
      name: "Test Landlord",
    },
  });

  const landlord = await prisma.landlord.upsert({
    where: { id: user.id },
    update: {},
    create: {
      userId: user.id,
    },
  });

  const property = await prisma.property.create({
    data: {
      landlordId: landlord.id,
      label: "Unit 1",
      address1: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
    },
  });

  await prisma.screening.create({
    data: {
      landlordId: landlord.id,
      propertyId: property.id,
      applicantEmail: "applicant@example.com",
      applicantName: "Alex Applicant",
      status: "PENDING_CONSENT",
    },
  });

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
