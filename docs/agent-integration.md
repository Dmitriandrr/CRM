# AI Agent Integration
Base URL: `http://localhost:3000`
Auth: `agent_api_key` header. Keys and scopes managed via Settings > AI Agent page or direct DB seeding.

## Scopes
- read:schedule
- write:bookings
- read:clients
- write:clients
- read:payments
- write:payments
- read:leads
- write:leads
- write:messages
- read:analytics

## Core Endpoints
- GET /api/agent/schedule?from&to
- GET /api/agent/sessions/{id}
- GET /api/agent/clients?phone=...&name=...
- POST /api/agent/clients { name, phone, email }
- POST /api/agent/bookings { clientId, sessionId }
- POST /api/agent/bookings/{id}/cancel { reason }
- POST /api/agent/attendance/mark { clientId, sessionId }
- POST /api/agent/leads { name, phone, source }
- POST /api/agent/leads/{id}/move-stage { statusStage }
- POST /api/agent/payments { clientId, amount, currency, method }
- GET /api/agent/analytics/summary
- POST /api/agent/conversations/log { clientId, channel, direction, message, ts }
- POST /api/agent/command { command, args }

## Command Router
Supported commands:
- `book_client` { clientId, sessionId }
- `cancel_booking` { bookingId, reason }
- `mark_attendance` { clientId, sessionId }
- `create_lead` { name, phone }

## Webhooks
Configure via `WebhookConfig` table (seeded). Events: booking.created, booking.cancelled, membership.expiring_soon, lead.no_response_24h. Payload contains event name, entity id, and timestamp.

## Curl Examples
```bash
curl -H "agent_api_key: demo-agent-key" "http://localhost:3000/api/agent/schedule?from=2024-01-01&to=2024-01-07"

curl -H "agent_api_key: demo-agent-key" -X POST -H "Content-Type: application/json" \
  -d '{"clientId":"c1","sessionId":"s1"}' http://localhost:3000/api/agent/bookings
```
