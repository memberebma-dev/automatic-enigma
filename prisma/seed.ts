import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const org = await prisma.organization.create({
    data: {
      name: "Rivera Plumbing & Heating",
      users: {
        create: [
          {
            name: "Jamie Rivera",
            email: "jamie@riveraplumbing.test",
            passwordHash,
            role: "ADMIN",
          },
          {
            name: "Sam Torres",
            email: "sam@riveraplumbing.test",
            passwordHash,
            role: "TECHNICIAN",
          },
        ],
      },
    },
    include: { users: true },
  });

  const tech = org.users.find((user) => user.role === "TECHNICIAN")!;

  const customer = await prisma.customer.create({
    data: {
      organizationId: org.id,
      name: "Dana Whitfield",
      phone: "555-201-4488",
      email: "dana@example.com",
      address: "482 Maple St, Springfield",
      notes: "Gate code is 1245. Dog is friendly.",
    },
  });

  const secondCustomer = await prisma.customer.create({
    data: {
      organizationId: org.id,
      name: "Northside Diner",
      phone: "555-390-2211",
      address: "12 Commerce Ave, Springfield",
    },
  });

  await prisma.job.create({
    data: {
      organizationId: org.id,
      customerId: customer.id,
      assignedTechId: tech.id,
      title: "Water heater replacement",
      description: "Replace 40-gal water heater, haul away old unit.",
      address: customer.address,
      status: "SCHEDULED",
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
    },
  });

  const completedJob = await prisma.job.create({
    data: {
      organizationId: org.id,
      customerId: secondCustomer.id,
      assignedTechId: tech.id,
      title: "Grease trap service",
      description: "Quarterly grease trap cleanout.",
      address: secondCustomer.address,
      status: "COMPLETED",
      scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
      lineItems: {
        create: [
          { type: "LABOR", description: "Cleanout labor (2 hrs)", quantity: 2, unitPrice: 95 },
          { type: "FEE", description: "Disposal fee", quantity: 1, unitPrice: 40 },
        ],
      },
    },
  });

  console.log("Seeded organization:", org.name);
  console.log("Login as jamie@riveraplumbing.test / password123");
  console.log("Completed job ready to invoice:", completedJob.title);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
