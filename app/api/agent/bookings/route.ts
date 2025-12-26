import { NextResponse } from 'next/server';
import { assertAgent } from '@/lib/agent-auth';
import { bookClientForSession } from '@/lib/booking';

export async function POST(request: Request) {
  const check = await assertAgent(request, ['write:bookings']);
  if (check.response) return check.response;
  const body = await request.json();
  try {
    const res = await bookClientForSession({ clientId: body.clientId, sessionId: body.sessionId });
    return NextResponse.json(res);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
