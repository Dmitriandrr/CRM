import { prisma } from '@/lib/prisma';
import Link from 'next/link';

const stages = ['New', 'Contacted', 'Trial Booked', 'Trial Attended', 'Offer Made', 'Membership Purchased', 'Active Client', 'At Risk', 'Churned'];

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Leads Pipeline</h1>
        <Link href="/docs" className="text-sm text-blue-600">API Docs</Link>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {stages.map((stage) => (
          <div key={stage} className="card">
            <div className="font-semibold mb-2">{stage}</div>
            <div className="space-y-2">
              {leads.filter((l) => l.statusStage === stage).map((lead) => (
                <div key={lead.id} className="border rounded p-2">
                  <div className="font-medium">{lead.name}</div>
                  <div className="text-xs text-gray-500">{lead.phone}</div>
                  <div className="text-xs">Source: {lead.source}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
