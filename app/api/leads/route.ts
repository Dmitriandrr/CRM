import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/server-auth-options';
import { logAudit } from '@/lib/audit';

export async function GET() {
  const leads = await prisma.lead.findMany({ include: { tasks: true } });
  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  const body = await request.json();
  const session = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const lead = await prisma.lead.create({
    data: {
      name: body.name,
      phone: body.phone,
      instagramHandle: body.instagramHandle,
      whatsapp: body.whatsapp,
      source: body.source ?? 'unknown',
      statusStage: body.statusStage ?? 'New',
      ownerUserId: (session.user as any).id,
      notes: body.notes,
    },
  });
  await logAudit({
    userId: (session.user as any).id,
    action: 'lead.create',
    entityType: 'Lead',
    entityId: lead.id,
    after: lead,
  });
  return NextResponse.json(lead, { status: 201 });
}
