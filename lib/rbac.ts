import { getServerSession } from 'next-auth';
import { Role } from '@prisma/client';
import { authOptions } from './server-auth-options';

export async function requireRole(roles: Role[]) {
  const session = await getServerSession(authOptions as any);
  if (!session?.user || !roles.includes((session.user as any).role)) {
    throw new Error('Unauthorized');
  }
  return session;
}
