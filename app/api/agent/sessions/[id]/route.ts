import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertAgent } from '@/lib/agent-auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const { response } = await assertAgent(request, ['read:schedule']);
  if (response) return response;
  const session = await prisma.session.findUnique({
    where: { id: params.id },
    include: { classType: true, bookings: { include: { client: true } }, waitlist: true },
  });
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(session);
}
