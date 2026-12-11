# Unified Business Social Hub

An offline-first, multi-platform messaging reliability engine with a deterministic chaos lab, convergent conversation state model, and Next.js inbox/inspector UI.

Runs completely locally with **embedded SQLite**, a **local append-only event log**, and **zero external services** (no Docker, no Redis, no PostgreSQL server, no live social media APIs, and no real customer data).

## Current Status (Built vs. Planned)

### Built (Phase 0 Scaffolding)
- Next.js 14 App Router shell, Redux Toolkit store, and `/api/health` route
- Embedded SQLite schema (`prisma/schema.prisma`) and Prisma client singleton (`src/lib/db.js`)
- Local append-only JSONL event log (`src/lib/event-log.js`)
- Embedded SQLite-backed job queue and replayable dead-letter queue (`src/lib/job-queue.js`, `workers/`)
- Provider adapter base interface and registry (`src/integrations/`)
- AES-256-GCM credential encryption, RBAC/workspace scoping helpers, and Phase 0 offline verification tests (`tests/phase0-verification.test.mjs`)

### Planned (To Be Built in Coding Sessions)
1. **Convergent Conversation State Model (Core Focus)** *(Planned)*
   - Custom conversation state model handling message edits, deletes, duplicates, and late/out-of-order arrivals so any delivery order converges to the exact same final thread, verified with property tests.
2. **Local Multi-Platform Simulators & Virtual Clock** *(Planned)*
   - Four local simulators (Facebook Messenger, Instagram DM, WhatsApp Business, Telegram) with synthetic data, distinct webhook schemas, HMAC signature checks, `429` rate limits, and WhatsApp's 24-hour reply window.
3. **Deterministic Chaos Harness & Schedule Shrinker** *(Planned)*
   - Seeded virtual-clock fault runner so any failing run replays identically and shrinks to a minimal failing event schedule.
4. **Outbound Delivery, Per-Account Backoff & Isolation** *(Planned)*
   - Per-platform/per-account rate limiting and backoff so throttling or outages on one platform never block healthy platforms.
5. **Next.js Unified Inbox & Replay Inspector UI** *(Planned)*
   - Thin UI on top of the engine to inspect converged threads, queue/DLQ status, and replay schedules.

## Technology Stack

- **Framework:** Next.js 14 (App Router), React 18, Node.js
- **Language:** JavaScript (ES6+), no TypeScript
- **UI & State:** React Bootstrap 5, Redux Toolkit, Formik & Yup
- **Storage & Queueing:** Embedded SQLite via Prisma ORM, local append-only JSONL event log, SQLite-backed job queue & DLQ
- **Security:** AES-256-GCM encryption for local simulator tokens, HMAC webhook signature checks, workspace-scoped multi-tenant queries

## Repository Structure

```text
unified-business-social-hub/
├── LICENSE                          # MIT License
├── prisma/
│   └── schema.prisma                # Embedded SQLite schema (threads, event log, job queue)
├── src/
│   ├── app/                         # Next.js App Router pages and API route handlers
│   │   ├── api/health/route.js      # Embedded SQLite, event-log, and queue health check
│   │   └── page.js                  # Engine overview dashboard
│   ├── integrations/                # Provider adapter interface and registry
│   ├── lib/
│   │   ├── api-response.js          # Standard API response envelope
│   │   ├── crypto.js                # AES-256-GCM credential encryption
│   │   ├── db.js                    # Prisma SQLite client singleton
│   │   ├── event-log.js             # Append-only local JSONL event log
│   │   ├── job-queue.js             # Embedded SQLite job queue, retries, and DLQ
│   │   └── security.js              # Multi-tenant scoping & RBAC helpers
│   ├── providers/                   # Client Redux store provider
│   └── store/                       # Redux Toolkit store and slices
├── tests/
│   └── phase0-verification.test.mjs # Offline architecture & embedded storage tests
├── workers/
│   ├── index.js                     # Embedded SQLite background worker process
│   └── queues.js                    # Queue helpers
├── .env.example                     # Local offline environment configuration
└── package.json
```

## Quick Start (100% Offline)

No Docker, Postgres, or Redis required.

```bash
# 1. Install dependencies
npm install

# 2. Create local environment file
cp .env.example .env

# 3. Generate Prisma client and initialize local SQLite database
npm run prisma:generate
npm run prisma:push

# 4. Run verification tests
npm test

# 5. Start the Next.js app
npm run dev

# 6. (Optional) Start the embedded background worker in another terminal
npm run worker
```

Open [http://localhost:3000](http://localhost:3000) or inspect `/api/health`.

## License

This project is licensed under the [MIT License](LICENSE).
