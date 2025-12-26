import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({ orderBy: { createdAt: 'desc' }, include: { memberships: true } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Clients</h1>
      <div className="grid grid-cols-2 gap-3">
        {clients.map((c) => (
          <div key={c.id} className="card">
            <div className="font-semibold">{c.name}</div>
            <div className="text-sm text-gray-600">{c.phone}</div>
            <div className="text-xs">Memberships: {c.memberships.length}</div>
            <Link href={`/clients/${c.id}`} className="text-blue-600 text-sm">Open profile</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
