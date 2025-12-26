import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/server-auth-options';
import { logAudit } from '@/lib/audit';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  const before = await prisma.lead.findUnique({ where: { id: params.id } });
  const lead = await prisma.lead.update({
    where: { id: params.id },
    data: {
      statusStage: body.statusStage,
    },
  });
  await logAudit({
    userId: (session.user as any).id,
    action: 'lead.moveStage',
    entityType: 'Lead',
    entityId: lead.id,
    before,
    after: lead,
  });
  return NextResponse.json(lead);
}
