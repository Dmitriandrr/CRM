import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';

export default async function CalendarPage() {
  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 24 * 3600 * 1000);
  const sessions = await prisma.session.findMany({
    where: { startAt: { gte: now, lte: weekAhead } },
    include: { classType: true, bookings: { include: { client: true } }, waitlist: true },
    orderBy: { startAt: 'asc' },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Schedule (Next 7 days)</h1>
      <div className="space-y-3">
        {sessions.map((s) => (
          <div key={s.id} className="card">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{s.classType.name}</div>
                <div className="text-sm text-gray-600">{format(new Date(s.startAt), 'MMM d p')} - {format(new Date(s.endAt), 'p')}</div>
              </div>
              <div className="text-sm">Capacity: {(s.capacityOverride ?? s.classType.defaultCapacity)} | Booked: {s.bookings.length} | Waitlist: {s.waitlist.length}</div>
            </div>
            <div className="mt-2 text-sm text-gray-600">Attendees: {s.bookings.map((b) => b.client.name).join(', ') || 'None'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
