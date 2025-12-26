import { prisma } from '@/lib/prisma';

export default async function PaymentsPage() {
  const payments = await prisma.payment.findMany({ include: { client: true }, orderBy: { createdAt: 'desc' } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payments</h1>
      <div className="space-y-2">
        {payments.map((p) => (
          <div key={p.id} className="card flex justify-between items-center">
            <div>
              <div className="font-semibold">{p.client.name}</div>
              <div className="text-sm text-gray-600">{new Date(p.createdAt).toLocaleString()}</div>
            </div>
            <div className="text-sm">{p.amount} {p.currency} · {p.status} ({p.method})</div>
          </div>
        ))}
      </div>
    </div>
  );
}
