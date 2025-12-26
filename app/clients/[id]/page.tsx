import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export default async function ClientProfile({ params }: { params: { id: string } }) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      bookings: { include: { session: { include: { classType: true } } } },
      memberships: { include: { type: true } },
      payments: true,
      conversations: true,
      tasks: true,
    },
  });
  if (!client) return notFound();
  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-bold text-xl">{client.name}</div>
        <div className="text-sm text-gray-600">{client.phone} · {client.email}</div>
        <p className="mt-2 text-sm">{client.notes}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <div className="font-semibold mb-2">Memberships</div>
          {client.memberships.map((m) => (
            <div key={m.id} className="text-sm">{m.type.name} · {m.status} · remaining {m.remainingClasses ?? 'unlimited'}</div>
          ))}
        </div>
        <div className="card">
          <div className="font-semibold mb-2">Payments</div>
          {client.payments.map((p) => (
            <div key={p.id} className="text-sm">{p.amount} {p.currency} ({p.status})</div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="font-semibold mb-2">Attendance</div>
        {client.bookings.map((b) => (
          <div key={b.id} className="text-sm">{b.session.classType.name} · {new Date(b.session.startAt).toLocaleString()} · {b.status}</div>
        ))}
      </div>
      <div className="card">
        <div className="font-semibold mb-2">Conversations</div>
        {client.conversations.map((c) => (
          <div key={c.id} className="text-sm">[{c.channel}] {c.message}</div>
        ))}
      </div>
    </div>
  );
}
