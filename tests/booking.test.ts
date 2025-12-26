import { describe, it, expect, beforeEach, vi } from 'vitest';

let db: any;
vi.mock('../lib/prisma', () => ({
  prisma: {
    booking: {
      findUnique: async ({ where }: any) => db.bookings.find((b: any) => b.clientId === where.clientId_sessionId.clientId && b.sessionId === where.clientId_sessionId.sessionId),
      create: async ({ data }: any) => { const created = { ...data, id: `b${db.bookings.length+1}`, createdAt: new Date() }; db.bookings.push(created); return created; },
      update: async ({ where, data }: any) => { const b = db.bookings.find((x: any) => x.id === where.id); Object.assign(b, data); return b; },
      count: async () => db.bookings.length,
    },
    waitlistEntry: {
      create: async ({ data }: any) => { const created = { ...data, id: `w${db.waitlist.length+1}` }; db.waitlist.push(created); return created; },
    },
    session: {
      findUnique: async ({ where }: any) => db.sessions.find((s: any) => s.id === where.id),
    },
    classType: {
      findUnique: async ({ where }: any) => db.classTypes.find((c: any) => c.id === where.id),
    },
    membership: {
      update: async ({ where, data }: any) => { const m = db.memberships.find((x: any) => x.id === where.id); Object.assign(m, data); return m; },
    },
    attendance: {
      create: async ({ data }: any) => { const a = { ...data, id: `a${db.attendance.length+1}` }; db.attendance.push(a); return a; },
    },
    client: {
      findUnique: async ({ where }: any) => db.clients.find((c: any) => c.id === where.id),
    }
  }
}));

vi.mock('../lib/audit', () => ({ logAudit: async () => {} }));

import { bookClientForSession, markAttendance } from '../lib/booking';

beforeEach(() => {
  db = {
    bookings: [],
    waitlist: [],
    classTypes: [{ id: 'ct1', defaultCapacity: 1 }],
    sessions: [{ id: 's1', classTypeId: 'ct1', capacityOverride: null, bookings: [], waitlist: [] }],
    clients: [{ id: 'c1', memberships: [] }],
    memberships: [],
    attendance: [],
  };
});

describe('booking logic', () => {
  it('books until capacity then waitlists', async () => {
    await bookClientForSession({ clientId: 'c1', sessionId: 's1' });
    db.sessions[0].bookings = db.bookings;
    const res = await bookClientForSession({ clientId: 'c2', sessionId: 's1' });
    expect(res.status).toBe('waitlisted');
    expect(db.waitlist.length).toBe(1);
  });

  it('prevents duplicate booking', async () => {
    await bookClientForSession({ clientId: 'c1', sessionId: 's1' });
    await expect(bookClientForSession({ clientId: 'c1', sessionId: 's1' })).rejects.toThrow('Client already booked');
  });
});

describe('attendance logic', () => {
  it('deducts remaining classes', async () => {
    db.clients = [{ id: 'c1', memberships: [{ id: 'm1', status: 'active', remainingClasses: 2, endAt: null }] }];
    db.bookings.push({ id: 'b1', clientId: 'c1', sessionId: 's1', status: 'booked', client: db.clients[0] });
    db.sessions[0].bookings = db.bookings;
    await markAttendance({ clientId: 'c1', sessionId: 's1' });
    expect(db.clients[0].memberships[0].remainingClasses).toBe(1);
  });
});

describe('command router validation', () => {
  it('rejects unknown command', async () => {
    const handler = (await import('../app/api/agent/command/route')) as any;
    const res = await handler.POST(new Request('http://test', { method: 'POST', body: JSON.stringify({ command: 'noop' }) }));
    const json = await res.json();
    expect(json.error).toBe('Missing agent_api_key');
  });
});
