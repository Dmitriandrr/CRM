import { prisma } from '@/lib/prisma';

export default async function SettingsPage() {
  const keys = await prisma.agentApiKey.findMany({ orderBy: { createdAt: 'desc' } });
  const webhooks = await prisma.webhookConfig.findMany();
  const coaches = await prisma.user.findMany({ where: { role: { in: ['COACH', 'ADMIN', 'OWNER'] } } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="card">
        <div className="font-semibold mb-2">Team</div>
        {coaches.map((c) => (
          <div key={c.id} className="text-sm">{c.name} ({c.role})</div>
        ))}
      </div>
      <div className="card">
        <div className="font-semibold mb-2">AI Agent Keys</div>
        {keys.map((k) => (
          <div key={k.id} className="text-sm">{k.name}: {k.scopes.join(', ')} {k.revoked ? '(revoked)' : ''}</div>
        ))}
        <p className="text-xs text-gray-500 mt-2">Manage keys via POST /api/agent-keys (see docs).</p>
      </div>
      <div className="card">
        <div className="font-semibold mb-2">Webhooks</div>
        {webhooks.map((w) => (
          <div key={w.id} className="text-sm">{w.url} ({w.enabled ? 'enabled' : 'disabled'})</div>
        ))}
      </div>
    </div>
  );
}
