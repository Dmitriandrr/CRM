import { NextResponse } from 'next/server';
import { prisma } from './prisma';

export async function assertAgent(request: Request, requiredScopes: string[]) {
  const key = request.headers.get('agent_api_key');
  if (!key) return { response: NextResponse.json({ error: 'Missing agent_api_key' }, { status: 401 }) };
  const apiKey = await prisma.agentApiKey.findUnique({ where: { key } });
  if (!apiKey || apiKey.revoked) return { response: NextResponse.json({ error: 'Invalid key' }, { status: 401 }) };
  const missing = requiredScopes.filter((s) => !apiKey.scopes.includes(s));
  if (missing.length) return { response: NextResponse.json({ error: 'Missing scopes', missing }, { status: 403 }) };
  return { apiKey };
}
