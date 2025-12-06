import { PrismaClient, Role, Plan, UploadFileType, UploadStatus, OrderStatus, NotificationType, NotificationChannel, NotificationStatus, Decision } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Demo orgs
  const demoOrgs = [
    { id: "org-demo-1", name: "Demo Org One", email: "demo1@gemint.local" },
    { id: "org-demo-2", name: "Demo Org Two", email: "demo2@gemint.local" }
  ];

  for (const org of demoOrgs) {
    await prisma.organisation.upsert({
      where: { id: org.id },
      update: {},
      create: {
        id: org.id,
        name: org.name,
        plan: Plan.STARTER,
        alertConfig: {
          channels: { email: true, whatsapp: false },
          events: { newTender: true, closingSoon: true, paymentOverdue: true }
        },
        users: {
          create: {
            email: org.email,
            name: "Demo User",
            role: Role.OWNER,
            passwordHash: "$2a$10$yK7cBxGZBAsoAhH4m6qJeOMsR/ENhpS2A/OzHkuOrE7H0TlJjWZOq" // Demo123!
          }
        }
      }
    });

    await prisma.vendorProfile.upsert({
      where: { orgId: org.id },
      update: {},
      create: {
        orgId: org.id,
        businessType: "General Supplier",
        categories: ["4321", "1234", "9987"],
        statesServed: ["Delhi", "Maharashtra", "Karnataka"],
        avgOrderValue: 750000,
        capacityNotes: "Handles mid-size tenders",
        keywords: ["printing", "stationery", "hardware"]
      }
    });
  }

  // Buyers
  const states = ["Delhi", "Maharashtra", "Karnataka", "Tamil Nadu", "Gujarat"];
  for (let i = 0; i < 30; i++) {
    await prisma.buyer.create({
      data: {
        name: `Buyer ${i + 1}`,
        code: `B-${1000 + i}`,
        department: ["Admin", "Transport", "Health", "Education"][i % 4],
        state: states[i % states.length],
        totalTenders: 50 + i,
        avgTenderValue: 500000 + i * 10000,
        medianTenderValue: 400000 + i * 8000,
        avgAwardTimeDays: 30 + (i % 10)
      }
    });
  }

  const buyers = await prisma.buyer.findMany();

  // Tenders
  const categories = ["4321", "1234", "5678", "2468", "1122"];
  const titles = ["Office Supplies", "IT Hardware", "Furniture", "Consulting Services", "Networking Equipment"];

  for (let i = 0; i < 100; i++) {
    const buyer = buyers[i % buyers.length];
    const tender = await prisma.tender.create({
      data: {
        source: "GeM",
        externalId: `GEM-${1000 + i}`,
        title: `${titles[i % titles.length]} ${i + 1}`,
        description: `Procurement of ${titles[i % titles.length]} for department ${buyer.department}. Eligibility includes past performance and GST.`,
        buyerOrgName: buyer.name,
        buyerOrgCode: buyer.code || undefined,
        department: buyer.department,
        categoryCode: categories[i % categories.length],
        categoryName: "Category",
        estimatedValue: 200000 + i * 5000,
        emdAmount: 10000,
        location: buyer.state,
        bidStartDate: new Date(),
        bidEndDate: new Date(Date.now() + (5 + (i % 10)) * 24 * 60 * 60 * 1000),
        publishDate: new Date(),
        status: i % 4 === 0 ? "CLOSED" : "OPEN",
        buyerId: buyer.id
      }
    });

    if (i % 3 === 0) {
      await prisma.tenderAIAnalysis.upsert({
        where: { tenderId: tender.id },
        update: {},
        create: {
          tenderId: tender.id,
          summary: `Stub summary for ${tender.title}`,
          eligibilityNotes: "Basic eligibility applies; verify turnover and experience.",
          documentsRequired: ["PAN", "GST", "Experience certificates"],
          riskFlags: ["Auto-generated"],
          parsedItems: [],
          computedFields: { confidence: 0.5 },
          lastProcessedAt: new Date()
        }
      });
    }

    if (i % 4 === 0) {
      await prisma.orgTenderScore.create({
        data: {
          orgId: demoOrgs[0].id,
          tenderId: tender.id,
          suitabilityScore: 60 + (i % 30),
          profitabilityScore: 50 + (i % 20),
          fitReason: "Demo score",
          isStarred: i % 8 === 0,
          decision: Decision.CONSIDER
        }
      });
    }
  }

  // Orders for org 1
  for (let i = 0; i < 50; i++) {
    const buyer = buyers[i % buyers.length];
    await prisma.orgOrder.create({
      data: {
        orgId: demoOrgs[0].id,
        buyerId: buyer.id,
        tenderId: null,
        orderRef: `ORD-${i + 1}`,
        orderDate: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000),
        orderAmount: 100000 + i * 5000,
        itemDescription: `Order for ${titles[i % titles.length]}`,
        status: i % 3 === 0 ? OrderStatus.COMPLETED : OrderStatus.ONGOING
      }
    });
  }

  await prisma.notification.createMany({
    data: [
      {
        orgId: demoOrgs[0].id,
        type: NotificationType.NEW_TENDER,
        payload: { message: "New tender available" },
        channel: NotificationChannel.IN_APP,
        status: NotificationStatus.PENDING
      },
      {
        orgId: demoOrgs[0].id,
        type: NotificationType.TENDER_CLOSING,
        payload: { message: "Tender closing soon" },
        channel: NotificationChannel.EMAIL,
        status: NotificationStatus.PENDING
      }
    ]
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

