import { prisma } from './prisma';

export async function logAudit(params: {
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: any;
  after?: any;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      before: params.before as any,
      after: params.after as any,
    },
  });
}
