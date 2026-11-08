# Unified Business Social Hub

A multi-tenant, enterprise-grade SaaS application designed to centralize business customer communications across multiple social media platforms (Facebook Pages, Instagram Business, WhatsApp Cloud API, Telegram, X, LinkedIn) into one unified inbox and CRM.

---

## 🚀 Technology Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** JavaScript (ES6+), strictly **no TypeScript**
- **Frontend UI:** React Bootstrap 5, Bootstrap CSS, React Icons, Chart.js
- **State Management:** Redux Toolkit & Async Thunks
- **Forms & Validation:** Formik & Yup
- **Database & ORM:** PostgreSQL 16 & Prisma ORM
- **Queue & Caching:** Redis 7 & BullMQ
- **Background Workers:** Dedicated Node.js processes
- **Security:** AES-256-GCM token encryption at rest, Role-Based Access Control (RBAC), multi-tenant workspace isolation

---

## 📁 Repository Structure

```
unified-business-social-hub/
├── docs/                            # Architectural specifications & roadmap
│   ├── ARCHITECTURE.md              # Detailed system architecture & design
│   └── ROADMAP.md                   # Phased implementation plan & status
├── prisma/
│   └── schema.prisma                # Multi-tenant schema (User, Workspace, SocialAccount, etc.)
├── src/
│   ├── app/                         # Next.js App Router (Layouts, Pages, Route Handlers)
│   │   ├── api/health/route.js      # System health and diagnostic check
│   │   ├── globals.css              # SaaS design tokens and enterprise theme
│   │   ├── layout.js                # Root layout with Redux & Toast providers
│   │   └── page.js                  # Discovery and architecture dashboard
│   ├── components/                  # Reusable UI component library (Phase 1)
│   ├── integrations/                # Social Provider Framework & Registry
│   │   ├── base-provider.adapter.js # Common provider interface
│   │   └── provider.registry.js     # Adapter registry singleton
│   ├── lib/                         # Core infrastructure singletons
│   │   ├── api-response.js          # Standardized API response format
│   │   ├── crypto.js                # AES-256-GCM credential encryption
│   │   ├── db.js                    # Prisma client singleton
│   │   ├── redis.js                 # Redis client connection manager
│   │   └── security.js              # Multi-tenant query scoping & RBAC checks
│   ├── providers/                   # Client-side context & store wrappers
│   ├── services/                    # Domain business logic
│   └── store/                       # Redux Toolkit store & slices
├── tests/                           # Automated verification test suite
├── workers/                         # Asynchronous BullMQ background worker
│   ├── index.js                     # Worker entry point
│   └── queues.js                    # Queue configurations
├── docker-compose.yml               # Local PostgreSQL & Redis services
└── package.json                     # Scripts and dependencies
```

---

## 🛠️ Quick Start & Local Setup

### 1. Prerequisites
- Node.js `20.14.0+`
- Docker & Docker Compose (for local PostgreSQL & Redis)

### 2. Environment Setup
Copy the blueprint environment file and adjust secrets if necessary:
```bash
cp .env.example .env
```

### 3. Spin up Infrastructure (PostgreSQL & Redis)
```bash
docker compose up -d
```

### 4. Generate Prisma Client
```bash
npm run prisma:generate
```

### 5. Run Architecture Verification Tests
```bash
npm test
```

### 6. Run Next.js Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### 7. Run Dedicated Background Worker (in separate terminal)
```bash
npm run worker
```

---

## 🔒 Security Architecture Highlights

1. **Multi-Tenant Isolation:** Every data access query is strictly scoped to the user's active workspace on the server side (`scopeToWorkspace`).
2. **Encrypted Token Vault:** Social media OAuth tokens are encrypted using AES-256-GCM before writing to the database; tokens are never exposed to browser components.
3. **Webhook Verification & Idempotency:** Inbound social platform webhooks are cryptographically validated, logged to prevent duplicate execution, and processed asynchronously via BullMQ.
4. **Standard API Envelope:** All route handlers return consistent `{ success, message, data, error, pagination, timestamp }` structures.

---

## 📋 Development Methodology

This project is built under strict incremental phase discipline:
- **Phase 0:** Project Discovery & Architecture *(Current - Completed, Awaiting Approval)*
- **Phase 1:** UI Foundation & Design System *(Next)*
- Refer to [docs/ROADMAP.md](docs/ROADMAP.md) for full phase details.

