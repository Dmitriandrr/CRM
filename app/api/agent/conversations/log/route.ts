import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const check = await assertAgent(request, ['write:messages']);
  if (check.response) return check.response;
  const body = await request.json();
  const log = await prisma.conversationLog.create({
    data: {
      clientId: body.clientId,
      channel: body.channel,
      direction: body.direction,
      message: body.message,
      occurredAt: body.ts ? new Date(body.ts) : new Date(),
      leadId: body.leadId,
    },
  });
  return NextResponse.json(log, { status: 201 });
}
