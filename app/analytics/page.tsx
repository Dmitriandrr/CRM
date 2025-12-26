import { prisma } from '@/lib/prisma';

export default async function AnalyticsPage() {
  const revenue = await prisma.payment.aggregate({ _sum: { amount: true } });
  const leads = await prisma.lead.count();
  const bookings = await prisma.booking.count();
  const memberships = await prisma.membership.count();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <div className="grid grid-cols-4 gap-3">
        <div className="card"><div className="text-sm text-gray-500">Revenue</div><div className="text-2xl font-bold">${revenue._sum.amount ?? 0}</div></div>
        <div className="card"><div className="text-sm text-gray-500">Leads</div><div className="text-2xl font-bold">{leads}</div></div>
        <div className="card"><div className="text-sm text-gray-500">Bookings</div><div className="text-2xl font-bold">{bookings}</div></div>
        <div className="card"><div className="text-sm text-gray-500">Memberships</div><div className="text-2xl font-bold">{memberships}</div></div>
      </div>
    </div>
  );
}
