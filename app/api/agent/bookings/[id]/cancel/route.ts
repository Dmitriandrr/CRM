import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const check = await assertAgent(request, ['write:bookings']);
  if (check.response) return check.response;
  const body = await request.json().catch(() => ({}));
  const booking = await prisma.booking.update({
    where: { id: params.id },
    data: { status: 'cancelled', cancellationReason: body.reason, cancellationTime: new Date() },
  });
  return NextResponse.json(booking);
}
