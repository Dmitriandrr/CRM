import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const check = await assertAgent(request, ['write:payments']);
  if (check.response) return check.response;
  const body = await request.json();
  const payment = await prisma.payment.create({
    data: {
      clientId: body.clientId,
      amount: body.amount,
      currency: body.currency ?? 'USD',
      method: body.method ?? 'cash',
      status: body.status ?? 'paid',
      reference: body.reference,
    },
  });
  return NextResponse.json(payment, { status: 201 });
}
