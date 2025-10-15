import { PrismaClient } from "@/app/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: { name: "Test User" },
    create: { email: "test@example.com", name: "Test User" },
  });

  const landlord = await prisma.landlord.create({ data: { userId: user.id } });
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
      applicantName: "Alice Applicant",
      rentMonthly: 2000,
    },
  });
}

main().finally(async () => prisma.$disconnect());
