import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertAgent } from '@/lib/agent-auth';

export async function GET(request: Request) {
  const { response } = await assertAgent(request, ['read:schedule']);
  if (response) return response;
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from') ? new Date(searchParams.get('from') as string) : undefined;
  const to = searchParams.get('to') ? new Date(searchParams.get('to') as string) : undefined;
  const sessions = await prisma.session.findMany({
    where: {
      startAt: { gte: from, lte: to },
    },
    include: { classType: true, bookings: { include: { client: true } }, waitlist: true },
    orderBy: { startAt: 'asc' },
  });
  return NextResponse.json(sessions);
}
