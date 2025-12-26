import { prisma } from './prisma';
import { logAudit } from './audit';

export type BookingResult = { status: 'booked' | 'waitlisted'; bookingId?: string; waitlistId?: string };

export async function bookClientForSession({ clientId, sessionId, userId }: { clientId: string; sessionId: string; userId?: string; }): Promise<BookingResult> {
  const existing = await prisma.booking.findUnique({ where: { clientId_sessionId: { clientId, sessionId } } });
  if (existing) throw new Error('Client already booked');
  const session = await prisma.session.findUnique({ where: { id: sessionId }, include: { bookings: true, waitlist: true } });
  if (!session) throw new Error('Session not found');
  const capacity = session.capacityOverride ?? session.classTypeId ? undefined : undefined;
  const capValue = session.capacityOverride ?? (await prisma.classType.findUnique({ where: { id: session.classTypeId } }))?.defaultCapacity ?? 10;
  if (session.bookings.length >= capValue) {
    const waitlistPosition = session.waitlist.length + 1;
    const wait = await prisma.waitlistEntry.create({ data: { clientId, sessionId, position: waitlistPosition } });
    await logAudit({ userId, action: 'booking.waitlist', entityType: 'Session', entityId: sessionId, after: wait });
    return { status: 'waitlisted', waitlistId: wait.id };
  }
  const booking = await prisma.booking.create({ data: { clientId, sessionId, status: 'booked', paymentStatus: 'unpaid' } });
  await logAudit({ userId, action: 'booking.create', entityType: 'Session', entityId: sessionId, after: booking });
  return { status: 'booked', bookingId: booking.id };
}

export async function markAttendance({ clientId, sessionId, userId }: { clientId: string; sessionId: string; userId?: string; }) {
  const booking = await prisma.booking.findUnique({ where: { clientId_sessionId: { clientId, sessionId } }, include: { client: { include: { memberships: { include: { type: true } } } } } });
  if (!booking) throw new Error('Booking not found');
  const membership = booking.client.memberships.find((m) => m.status === 'active' && (!m.endAt || m.endAt > new Date()));
  if (membership?.remainingClasses !== null && membership?.remainingClasses !== undefined) {
    if (membership.remainingClasses <= 0) throw new Error('No remaining classes');
    await prisma.membership.update({ where: { id: membership.id }, data: { remainingClasses: membership.remainingClasses - 1 } });
  }
  await prisma.attendance.create({ data: { clientId, sessionId, status: 'present', membershipId: membership?.id } as any });
  await prisma.booking.update({ where: { id: booking.id }, data: { status: 'attended' } });
  await logAudit({ userId, action: 'attendance.mark', entityType: 'Session', entityId: sessionId, after: { clientId } });
  return { ok: true };
}
