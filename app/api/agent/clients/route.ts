import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertAgent } from '@/lib/agent-auth';

export async function POST(request: Request) {
  const { response } = await assertAgent(request, ['write:clients']);
  if (response) return response;
  const body = await request.json();
  const existing = await prisma.client.findUnique({ where: { phone: body.phone } });
  if (existing) return NextResponse.json(existing);
  const client = await prisma.client.create({ data: { name: body.name, phone: body.phone, email: body.email } });
  return NextResponse.json(client, { status: 201 });
}

export async function GET(request: Request) {
  const { response } = await assertAgent(request, ['read:clients']);
  if (response) return response;
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get('phone');
  const name = searchParams.get('name');
  const clients = await prisma.client.findMany({
    where: {
      OR: [
        phone ? { phone } : undefined,
        name ? { name: { contains: name, mode: 'insensitive' } } : undefined,
      ].filter(Boolean) as any,
    },
  });
  return NextResponse.json(clients);
}
