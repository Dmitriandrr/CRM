import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { bookClientForSession, markAttendance } from '@/lib/booking';
import { prisma } from '@/lib/prisma';

const commands = {
  book_client: async (args: any) => bookClientForSession({ clientId: args.clientId, sessionId: args.sessionId }),
  cancel_booking: async (args: any) =>
    prisma.booking.update({ where: { id: args.bookingId }, data: { status: 'cancelled', cancellationReason: args.reason } }),
  mark_attendance: async (args: any) => markAttendance({ clientId: args.clientId, sessionId: args.sessionId }),
  create_lead: async (args: any) => prisma.lead.create({ data: { name: args.name, phone: args.phone, source: 'agent', statusStage: 'New' } }),
};

export async function POST(request: Request) {
  const check = await assertAgent(request, ['write:bookings']);
  if (check.response) return check.response;
  const body = await request.json();
  if (!body.command || !(body.command in commands)) {
    return NextResponse.json({ error: 'Unsupported command' }, { status: 400 });
  }
  try {
    const result = await commands[body.command as keyof typeof commands](body.args || {});
    return NextResponse.json({ ok: true, result });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
