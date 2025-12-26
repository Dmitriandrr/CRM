import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const check = await assertAgent(request, ['write:leads']);
  if (check.response) return check.response;
  const body = await request.json();
  const lead = await prisma.lead.update({ where: { id: params.id }, data: { statusStage: body.statusStage } });
  return NextResponse.json(lead);
}
