import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addDays, addHours } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  await prisma.agentApiKey.upsert({
    where: { key: 'demo-agent-key' },
    update: {},
    create: { name: 'Demo Agent', key: 'demo-agent-key', scopes: ['read:schedule','write:bookings','read:clients','write:clients','read:payments','write:payments','read:leads','write:leads','write:messages','read:analytics'] }
  });
  const users = [
    { email: 'owner@yoga.test', name: 'Owner', role: Role.OWNER },
    { email: 'admin@yoga.test', name: 'Admin', role: Role.ADMIN },
    { email: 'coach1@yoga.test', name: 'Coach One', role: Role.COACH },
  ];
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash: await bcrypt.hash('password123', 10) },
    });
  }

  const classTypes = await prisma.classType.createMany({
    data: [
      { name: 'Vinyasa Yoga', durationMinutes: 60, level: 'All', defaultCapacity: 12 },
      { name: 'Stretch & Mobility', durationMinutes: 45, level: 'Beginner', defaultCapacity: 10 },
    ],
    skipDuplicates: true,
  });

  await prisma.membershipType.createMany({
    data: [
      { name: 'Single Class', kind: 'single', classCount: 1, durationDays: 7, price: 20 },
      { name: '10-Class Pack', kind: 'pack', classCount: 10, durationDays: 90, price: 150 },
      { name: 'Unlimited Monthly', kind: 'unlimited', durationDays: 30, price: 120 },
      { name: 'Trial Week', kind: 'trial', durationDays: 7, price: 10 },
    ],
    skipDuplicates: true,
  });

  const clientPromises = Array.from({ length: 50 }).map((_, i) =>
    prisma.client.create({
      data: {
        name: `Client ${i + 1}`,
        phone: `+1555000${i.toString().padStart(3, '0')}`,
        email: `client${i + 1}@example.com`,
      },
    })
  );
  const clients = await Promise.all(clientPromises);

  const leadPromises = Array.from({ length: 60 }).map((_, i) =>
    prisma.lead.create({
      data: {
        name: `Lead ${i + 1}`,
        phone: `+1444000${i.toString().padStart(3, '0')}`,
        source: 'instagram',
        statusStage: 'New',
      },
    })
  );
  await Promise.all(leadPromises);

  const classTypeRecords = await prisma.classType.findMany();
  const sessions: any[] = [];
  for (let d = 0; d < 14; d++) {
    for (const ct of classTypeRecords) {
      const start = addHours(addDays(new Date(), d), 8 + (d % 3));
      sessions.push(await prisma.session.create({
        data: {
          startAt: start,
          endAt: addHours(start, ct.durationMinutes / 60),
          classTypeId: ct.id,
          coachId: (await prisma.user.findFirst({ where: { role: Role.COACH } }))?.id,
          cancelDeadlineHours: 6,
        },
      }));
    }
  }

  const membershipType = await prisma.membershipType.findFirst({ where: { kind: 'pack' } });
  for (let i = 0; i < 20; i++) {
    await prisma.membership.create({
      data: {
        clientId: clients[i].id,
        typeId: membershipType!.id,
        startAt: new Date(),
        endAt: addDays(new Date(), 60),
        remainingClasses: 10,
        status: 'active',
      },
    });
  }

  const payments = clients.slice(0, 20).map((c, idx) =>
    prisma.payment.create({
      data: {
        clientId: c.id,
        amount: 50 + idx,
        currency: 'USD',
        method: 'card',
        status: 'paid',
      },
    })
  );
  await Promise.all(payments);

  const bookingTargets = sessions.slice(0, 30);
  for (let i = 0; i < bookingTargets.length; i++) {
    await prisma.booking.create({
      data: { clientId: clients[i % clients.length].id, sessionId: bookingTargets[i].id, status: 'booked', paymentStatus: 'paid' },
    });
  }

  await prisma.webhookConfig.upsert({
    where: { id: 'default' },
    update: { url: 'https://example.com/webhook', secret: 'changeme' },
    create: { id: 'default', url: 'https://example.com/webhook', secret: 'changeme' },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
