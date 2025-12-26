import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const check = await assertAgent(request, ['read:analytics']);
  if (check.response) return check.response;
  const revenue = await prisma.payment.aggregate({ _sum: { amount: true } });
  const leads = await prisma.lead.count();
  const bookings = await prisma.booking.count();
  return NextResponse.json({ revenue: revenue._sum.amount ?? 0, leads, bookings });
}
