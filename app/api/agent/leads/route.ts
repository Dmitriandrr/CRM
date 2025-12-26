import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const check = await assertAgent(request, ['write:leads']);
  if (check.response) return check.response;
  const body = await request.json();
  const lead = await prisma.lead.create({ data: { name: body.name, phone: body.phone, source: body.source ?? 'agent', statusStage: 'New' } });
  return NextResponse.json(lead, { status: 201 });
}
