# 🏦 MyFinanceDashboard — Advanced AI Prompt

> **Project**: Personal Finance Dashboard — Loan Tracking System
> **Goal**: A self-hosted Docker application for tracking personal loans with a modern, responsive UI
> **Stack**: Next.js 15 (App Router) + TypeScript + Drizzle ORM + PostgreSQL + Tailwind CSS + shadcn/ui
> **Language**: Polish + English (i18n)
> **Auth**: Single-user, no authentication (local deployment)

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Versions](#2-tech-stack--versions)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Docker Setup](#4-docker-setup)
5. [Database Schema — Drizzle ORM](#5-database-schema--drizzle-orm)
6. [API Routes — Next.js Route Handlers](#6-api-routes--nextjs-route-handlers)
7. [Frontend Pages & Components](#7-frontend-pages--components)
8. [UI/UX Design System](#8-uiux-design-system)
9. [Feature Specification](#9-feature-specification)
10. [Internationalization (i18n)](#10-internationalization-i18n)
11. [Testing Strategy](#11-testing-strategy)
12. [Orchestrated Task Plan](#12-orchestrated-task-plan)
13. [Future Extensions](#13-future-extensions)

---

## 1. Project Overview

A personal finance dashboard focused on **loan/credit tracking**. The application runs locally via Docker and provides a complete CRUD interface for managing personal loans with full payment tracking, amortization scheduling, and dashboard analytics.

### Core Philosophy
- **Local-first**: all data stays on the user's machine
- **Responsive**: works on desktop and mobile browsers
- **Theme-aware**: full dark/light mode with system preference detection
- **Accessible**: WCAG AA compliant, keyboard-navigable
- **Extensible**: modular architecture that allows adding budgeting, investments, or expense tracking later

---

## 2. Tech Stack & Versions

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| Next.js | 15.x (App Router) | Full-stack React framework |
| React | 19.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Utility-first styling |
| shadcn/ui | latest | Accessible component library (built on Radix UI) |
| next-themes | latest | Dark/light mode |
| next-intl | latest | Internationalization (i18n) |
| Recharts | 2.x | Charts & data visualization |
| lucide-react | latest | Icons |
| date-fns | 4.x | Date formatting |
| zod | latest | Schema validation (shared frontend/backend) |
| @tanstack/react-table | 8.x | Data tables (for loan lists) |
| framer-motion | latest | Page transitions & micro-interactions |

### Backend (Next.js API Routes)
| Technology | Purpose |
|---|---|
| Next.js Route Handlers | REST API endpoints |
| Drizzle ORM | Type-safe PostgreSQL ORM |
| drizzle-orm + drizzle-zod | Schema + validation |
| zod | Input validation |
| pg | PostgreSQL driver |

### Database
| Technology | Version | Purpose |
|---|---|---|
| PostgreSQL | 16.x (Alpine) | Primary database |
| Drizzle Kit | latest | Migration management |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker | Containerization |
| Docker Compose | Multi-container orchestration |
| Node.js | 22.x (Alpine image) | Runtime |

---

## 3. Project Directory Structure

```
MyFinanceDashboard/
├── .dockerignore
├── .env.example
├── .env                          # Not committed to git
├── .gitignore
├── docker-compose.yml            # PostgreSQL + App
├── Dockerfile                    # Multi-stage Next.js build
├── Dockerfile.dev                # Dev mode with hot reload
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
├── drizzle.config.ts             # Drizzle Kit config
│
├── public/
│   ├── icons/
│   │   ├── favicon.ico
│   │   └── logo.svg
│   └── locales/
│       ├── en.json
│       └── pl.json
│
├── messages/                     # next-intl messages
│   ├── en.json
│   └── pl.json
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── [locale]/             # i18n dynamic segment
│   │   │   ├── layout.tsx        # Root layout (providers, theme, i18n)
│   │   │   ├── page.tsx          # Dashboard (main view)
│   │   │   ├── loading.tsx       # Loading skeleton
│   │   │   ├── error.tsx         # Error boundary
│   │   │   ├── not-found.tsx
│   │   │   │
│   │   │   ├── loans/
│   │   │   │   ├── page.tsx          # Loans list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx      # Add new loan
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # Edit loan details
│   │   │   │
│   │   │   ├── payments/
│   │   │   │   ├── page.tsx          # Payment calendar / history
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # Edit individual payment
│   │   │   │
│   │   │   └── settings/
│   │   │       └── page.tsx          # App settings (currency, theme, locale)
│   │   │
│   │   └── api/                 # Route Handlers (REST)
│   │       ├── loans/
│   │       │   ├── route.ts          # GET (list) / POST (create)
│   │       │   └── [id]/
│   │       │       └── route.ts      # GET / PUT / PATCH / DELETE
│   │       ├── payments/
│   │       │   ├── route.ts          # GET (list) / POST (create)
│   │       │   └── [id]/
│   │       │       └── route.ts      # GET / PUT / DELETE
│   │       └── stats/
│   │           └── route.ts          # GET dashboard aggregate stats
│   │
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components (installed)
│   │   ├── layout/
│   │   │   ├── AppShell.tsx          # Main layout wrapper
│   │   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   │   ├── TopBar.tsx            # Top bar (search, theme toggle, lang)
│   │   │   ├── MobileNav.tsx         # Bottom nav for mobile
│   │   │   └── Footer.tsx
│   │   ├── dashboard/
│   │   │   ├── StatsGrid.tsx         # Summary stat cards
│   │   │   ├── StatCard.tsx          # Single stat card
│   │   │   ├── DebtOverview.tsx      # Total debt + progress
│   │   │   ├── PaymentCalendar.tsx   # Upcoming payments timeline
│   │   │   ├── LoanDistribution.tsx  # Pie/donut chart by bank
│   │   │   ├── MonthlyPaymentChart.tsx # Bar chart monthly payments
│   │   │   ├── LoanStatusChart.tsx   # Status breakdown
│   │   │   └── RecentActivity.tsx    # Recent payment activity
│   │   ├── loans/
│   │   │   ├── LoanList.tsx          # Loan cards/table view
│   │   │   ├── LoanCard.tsx          # Single loan card
│   │   │   ├── LoanForm.tsx          # Create/edit loan form
│   │   │   ├── LoanDetail.tsx        # Loan detail view
│   │   │   ├── AmortizationTable.tsx # Payment schedule table
│   │   │   ├── LoanStatusBadge.tsx   # Status indicator
│   │   │   └── LoanFilters.tsx       # Filter/search loans
│   │   ├── payments/
│   │   │   ├── PaymentList.tsx       # Payment history list
│   │   │   ├── PaymentForm.tsx       # Record/manage payment
│   │   │   ├── PaymentRow.tsx        # Individual payment row
│   │   │   ├── PaymentCalendar.tsx   # Calendar view
│   │   │   └── BulkPaymentDialog.tsx # Mark multiple
│   │   ├── charts/
│   │   │   ├── DonutChart.tsx        # Reusable donut chart
│   │   │   ├── BarChart.tsx          # Reusable bar chart
│   │   │   ├── LineChart.tsx         # Reusable line chart (for projections)
│   │   │   ├── ProgressBar.tsx       # Animated progress bar
│   │   │   └── ChartTooltip.tsx      # Custom tooltip
│   │   └── shared/
│   │       ├── ThemeToggle.tsx       # Dark/light toggle
│   │       ├── LocaleSwitcher.tsx    # Language switcher
│   │       ├── CurrencyDisplay.tsx   # Format currency
│   │       ├── EmptyState.tsx        # When no data
│   │       ├── ConfirmDialog.tsx     # Delete confirmation
│   │       ├── PageHeader.tsx        # Page title + actions
│   │       ├── SearchInput.tsx       # Search bar
│   │       └── DataTable.tsx         # Generic sortable table
│   │
│   ├── db/
│   │   ├── index.ts              # Drizzle client instance
│   │   ├── schema/
│   │   │   ├── index.ts          # Re-export all schemas
│   │   │   ├── loans.ts          # Loans table schema
│   │   │   └── payments.ts       # Payments table schema
│   │   └── migrations/           # Auto-generated by Drizzle Kit
│   │
│   ├── lib/
│   │   ├── utils.ts              # cn() and general utilities
│   │   ├── constants.ts          # App-wide constants
│   │   ├── db.ts                 # DB connection helper
│   │   └── validation.ts         # Zod schemas (shared)
│   │
│   ├── services/
│   │   ├── loan-service.ts       # Loan CRUD business logic
│   │   ├── payment-service.ts    # Payment CRUD + calculations
│   │   └── stats-service.ts      # Aggregation calculations
│   │
│   ├── hooks/
│   │   ├── useLoans.ts           # Loan data fetching + mutations
│   │   ├── usePayments.ts        # Payment data fetching
│   │   ├── useStats.ts           # Dashboard stats fetching
│   │   ├── useCurrency.ts        # Currency formatting hook
│   │   └── useMediaQuery.ts      # Responsive breakpoints
│   │
│   ├── i18n/
│   │   ├── request.ts            # next-intl request config
│   │   └── routing.ts            # i18n routing config
│   │
│   └── types/
│       ├── loan.ts               # Loan TypeScript types
│       ├── payment.ts            # Payment types
│       └── api.ts                # API response types
│
├── scripts/
│   ├── seed.ts                   # Seed demo data
│   └── migrate.sh                # Migration helper
│
├── tests/
│   ├── e2e/
│   │   ├── loans.spec.ts         # Loan CRUD E2E tests
│   │   ├── dashboard.spec.ts     # Dashboard tests
│   │   └── payments.spec.ts      # Payment tests
│   ├── unit/
│   │   ├── services/
│   │   │   ├── loan-service.test.ts
│   │   │   └── payment-service.test.ts
│   │   └── utils.test.ts
│   └── integration/
│       └── api/
│           ├── loans.test.ts
│           └── payments.test.ts
│
└── docs/
    ├── ARCHITECTURE.md
    ├── API.md
    └── DEVELOPMENT.md
```

---

## 4. Docker Setup

### 4.1 Docker Compose (`docker-compose.yml`)

Two services:
1. **postgres** — PostgreSQL 16 Alpine
2. **app** — Next.js application

```yaml
version: "3.9"

services:
  postgres:
    image: postgres:16-alpine
    container_name: myfinance-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: myfinance
      POSTGRES_USER: myfinance
      POSTGRES_PASSWORD: myfinance_local_secret
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U myfinance"]
      interval: 5s
      timeout: 5s
      retries: 5

  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: runner
    container_name: myfinance-app
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://myfinance:myfinance_local_secret@postgres:5432/myfinance
      NEXTAUTH_SECRET: not-needed-single-user
      NEXT_PUBLIC_APP_URL: http://localhost:3000
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./messages:/app/messages

volumes:
  postgres_data:
```

### 4.2 Dockerfile (Multi-stage)

**Stage 1: Dependencies**
- Install pnpm (or npm)
- Copy package.json, pnpm-lock.yaml
- Install all dependencies

**Stage 2: Build**
- Copy source code
- Install Drizzle Kit
- Generate migrations
- Build Next.js application

**Stage 3: Runner (production)**
- Copy built artifacts
- Copy ./next.config.ts, ./public/
- Copy ./messages/ (for i18n)
- Set NODE_ENV=production
- Use `node server.js` (Next.js standalone output)
- Healthcheck on port 3000

### 4.3 Development Mode

`Dockerfile.dev` or `docker-compose.dev.yml`:
- Mount source as volume for hot reload
- Use `next dev` command
- No standalone output needed

### 4.4 Entrypoint Script

A shell script that:
1. Runs `drizzle-kit push` (or `drizzle-kit migrate`) on startup
2. Seeds demo data if database is empty
3. Starts Next.js

---

## 5. Database Schema — Drizzle ORM

### 5.1 Entities

#### 🏦 Loans Table (`loans`)

```typescript
// src/db/schema/loans.ts
import { pgTable, uuid, varchar, text, numeric, integer, date, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const loanStatusEnum = pgEnum('loan_status', ['active', 'archived', 'paid', 'defaulted']);

export const loans = pgTable('loans', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  // Basic info
  name: varchar('name', { length: 255 }).notNull(),               // e.g. "Kredyt hipoteczny PKO BP"
  bank: varchar('bank', { length: 255 }).notNull(),               // Bank name
  accountNumber: varchar('account_number', { length: 50 }).notNull(), // Payment account
  
  // Financial details
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  remainingAmount: numeric('remaining_amount', { precision: 12, scale: 2 }).notNull(),
  monthlyPayment: numeric('monthly_payment', { precision: 12, scale: 2 }).notNull(),
  interestRate: numeric('interest_rate', { precision: 5, scale: 2 }), // APR in %
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),
  
  // Payment schedule
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),                                       // Calculated or manual
  nextPaymentDate: date('next_payment_date'),
  paymentDay: integer('payment_day').notNull(),                    // Day of month (1-31)
  
  // Payment progress
  totalPayments: integer('total_payments').notNull(),              // Number of installments
  paidPayments: integer('paid_payments').notNull().default(0),
  
  // Status
  status: loanStatusEnum('status').notNull().default('active'),
  
  // Metadata
  description: text('description'),
  category: varchar('category', { length: 100 }),                  // "mortgage", "car", "personal", etc.
  
  // Timestamps
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
  archivedAt: timestamp('archived_at'),
});

export const loansRelations = relations(loans, ({ many }) => ({
  payments: many(payments),
}));
```

#### 💳 Payments Table (`payments`)

```typescript
// src/db/schema/payments.ts
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'paid', 'missed', 'skipped']);

export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  loanId: uuid('loan_id').notNull().references(() => loans.id, { onDelete: 'cascade' }),
  
  installmentNumber: integer('installment_number').notNull(),      // 1, 2, 3...
  dueDate: date('due_date').notNull(),
  paidDate: date('paid_date'),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 12, scale: 2 }),
  
  status: paymentStatusEnum('status').notNull().default('pending'),
  
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  loan: one(loans, {
    fields: [payments.loanId],
    references: [loans.id],
  }),
}));
```

### 5.2 Automatic Payment Generation

When a loan is created with:
- `totalAmount`: total loan value
- `monthlyPayment`: fixed monthly installment
- `paymentDay`: day of month
- `totalPayments`: number of installments

The system should AUTO-GENERATE `totalPayments` rows in the `payments` table:
- Each with `dueDate` = paymentDay of consecutive months from startDate
- `amount` = monthlyPayment (last may differ slightly due to rounding)
- `status` = 'pending'
- `installmentNumber` = sequential

### 5.3 Indexes

```typescript
// Add these in schema
import { index } from 'drizzle-orm/pg-core';

export const loans = pgTable('loans', {
  // ... columns
}, (table) => ({
  statusIdx: index('loans_status_idx').on(table.status),
  nextPaymentIdx: index('loans_next_payment_idx').on(table.nextPaymentDate),
}));

export const payments = pgTable('payments', {
  // ... columns
}, (table) => ({
  loanIdIdx: index('payments_loan_id_idx').on(table.loanId),
  statusIdx: index('payments_status_idx').on(table.status),
  dueDateIdx: index('payments_due_date_idx').on(table.dueDate),
}));
```

---

## 6. API Routes — Next.js Route Handlers

All routes live under `/src/app/api/`. Use Drizzle ORM with prepared statements for performance.

### 6.1 Loans API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/loans` | List all loans (with filters: status, sort) |
| `POST` | `/api/loans` | Create loan + auto-generate payment schedule |
| `GET` | `/api/loans/[id]` | Get single loan with payments |
| `PUT` | `/api/loans/[id]` | Full update loan |
| `PATCH` | `/api/loans/[id]` | Partial update (status, etc.) |
| `DELETE` | `/api/loans/[id]` | Soft-delete (archive) or hard delete |

**Query Parameters for GET /api/loans:**
- `status`: active | archived | paid | defaulted
- `sortBy`: name | amount | nextPaymentDate | createdAt
- `sortOrder`: asc | desc
- `search`: search by name or bank
- `limit`, `offset`: pagination

**POST /api/loans Request Body:**
```typescript
{
  name: string;
  bank: string;
  accountNumber: string;
  totalAmount: number;
  monthlyPayment: number;
  interestRate?: number;
  currency?: string;
  startDate: string;       // ISO date
  paymentDay: number;      // 1-31
  totalPayments: number;
  category?: string;
  description?: string;
}
```

### 6.2 Payments API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/payments` | List payments (with filters) |
| `POST` | `/api/payments` | Record a payment (change status to paid) |
| `GET` | `/api/payments/[id]` | Get single payment |
| `PUT` | `/api/payments/[id]` | Update payment (edit date, amount, notes) |
| `DELETE` | `/api/payments/[id]` | Delete payment record |

**Query Parameters for GET /api/payments:**
- `loanId`: filter by loan
- `status`: pending | paid | missed | skipped
- `from`, `to`: date range
- `limit`, `offset`: pagination

### 6.3 Stats API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stats` | Get dashboard statistics |

**Response:**
```typescript
{
  totalDebt: number;             // Sum of remainingAmount for active loans
  totalOriginal: number;         // Sum of totalAmount for all loans
  totalPaid: number;             // Sum of all paid payments
  paidPercentage: number;        // Overall progress
  activeLoansCount: number;
  nextPaymentDate: string | null;
  nextPaymentAmount: number | null;
  monthlyTotalOutgoing: number;  // Sum of all monthlyPayments for active loans
  averageInterestRate: number;
  nearestPayments: Array<{       // Next 5 upcoming payments
    loanName: string;
    amount: number;
    dueDate: string;
    daysUntilDue: number;
  }>;
  loansByStatus: {              // Counts per status
    active: number;
    archived: number;
    paid: number;
    defaulted: number;
  };
  currencySummary: {            // Total per currency
    [currency: string]: number;
  };
  monthlyProjection: Array<{    // Projection for next 12 months
    month: string;              // "2026-01"
    amount: number;
  }>;
}
```

### 6.4 Response Format

Every API response follows this structure:

```typescript
// Success
{
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

// Error
{
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>; // field validation errors
  };
}
```

Use HTTP status codes properly:
- `200` — Success (GET, PUT, PATCH)
- `201` — Created (POST)
- `204` — Deleted (DELETE)
- `400` — Validation error
- `404` — Not found
- `409` — Conflict
- `500` — Server error

### 6.5 Validation

Use Zod schemas shared between API and forms:

```typescript
// src/lib/validation.ts
import { z } from 'zod';
import { loanStatusEnum, paymentStatusEnum } from '@/db/schema/loans';

export const createLoanSchema = z.object({
  name: z.string().min(2).max(255),
  bank: z.string().min(2).max(255),
  accountNumber: z.string().min(2).max(50),
  totalAmount: z.number().positive(),
  monthlyPayment: z.number().positive(),
  interestRate: z.number().min(0).max(100).optional(),
  currency: z.string().length(3).default('PLN'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  paymentDay: z.number().int().min(1).max(31),
  totalPayments: z.number().int().positive(),
  category: z.string().max(100).optional(),
  description: z.string().optional(),
});

export const updateLoanSchema = createLoanSchema.partial();
export const updatePaymentSchema = z.object({ ... });
```

---

## 7. Frontend Pages & Components

### 7.1 Dashboard (`/` or `/[locale]/`)

**Purpose**: Main overview — at-a-glance financial status.

**Layout** (desktop):
```
┌─────────────────────────────────────────────────────┐
│ [Logo]  MyFinanceDashboard    [🔍] [🌙] [🇵🇱]    │  ← TopBar
├─────────────────────────────────────────────────────┤
│ ┌─────┬─────┬─────┬─────┐                            │
│ │ 💰  │ 📊  │ 📅  │ ✅  │  StatsGrid                │
│ │Total│Paid │Next │ Paid│  (4 stat cards)            │
│ │Debt │ 45% │1 234│ 89% │                            │
│ └─────┴─────┴─────┴─────┘                            │
│                                                       │
│ ┌──────────────────────────┐ ┌────────────────────┐ │
│ │ Active Loans Overview    │ │ 📈 Monthly Payment │ │
│ │ ┌─── [Progress Bar] ──┐ │ │    Projection      │ │
│ │ │ Loan A - 5,000/10k  │ │ │  [Bar Chart]       │ │
│ │ │ ████████░░░░ 50%    │ │ │                    │ │
│ │ └──────────────────────┘ │ │                    │ │
│ │ ┌─── [Progress Bar] ──┐ │ │                    │ │
│ │ │ Loan B - 1,200/3k   │ │ │                    │ │
│ │ │ ████░░░░░░░ 40%     │ │ │                    │ │
│ │ └──────────────────────┘ │ │                    │ │
│ └──────────────────────────┘ └────────────────────┘ │
│                                                       │
│ ┌────────────────────────────────────────────────┐   │
│ │ 🗓️ Upcoming Payments  (Next 5)               │   │
│ │ • Loan A — 1,200 zł — due in 3 days  [Pay]   │   │
│ │ • Loan B — 850 zł — due in 12 days  [Pay]    │   │
│ └────────────────────────────────────────────────┘   │
│                                                       │
│ ┌────────────────────┐ ┌─────────────────────────┐  │
│ │ 💳 By Bank         │ │ 📊 Status Distribution  │  │
│ │ [Donut Chart]      │ │ [Pie Chart]             │  │
│ │ PKO: 45%           │ │ Active: 3  Paid: 2     │  │
│ │ ING: 30%           │ │ Archived: 1             │  │
│ │ mBank: 25%         │ └─────────────────────────┘  │
│ └────────────────────┘                               │
└─────────────────────────────────────────────────────┘
```

**Statistics Cards** (dark/light variant):
- **Total Debt**: sum of remaining amounts → gradient accent (red tint for debt)
- **Paid Progress**: overall % paid → circular progress indicator
- **Next Payment**: nearest upcoming → yellow/amber accent
- **Loans Count**: active loans count → blue accent

### 7.2 Loans List (`/[locale]/loans`)

**Views**:
- **Card view** (default): responsive grid of LoanCards
- **Table view** (toggle): sortable DataTable

**LoanCard**:
```
┌──────────────────────────────────────────┐
│ 🏦 PKO BP                                │
│ Kredyt hipoteczny                        │
│                                          │
│ 💰 120,000.00 / 250,000.00 PLN    🔴🔴  │
│ ████████████████░░░░░░░░ 48%            │
│                                          │
│ 📅 Next: 2026-08-15 · 1,850 PLN         │
│ 🏷️ Active         [Edit] [🗑️]           │
└──────────────────────────────────────────┘
```

**Features**:
- Search by loan name/bank
- Filter by status (tabs: All | Active | Archived | Paid)
- Sort by amount, date, progress
- Bulk archive

### 7.3 Loan Detail / Edit (`/[locale]/loans/[id]`)

**Two sections**:

#### Top: Loan Details Form
```
┌─────────────────────────────────────────────┐
│ ✏️ Edit Loan                    [Save] [↩] │
├─────────────────────────────────────────────┤
│ ┌──────────────┐ ┌────────────────────┐    │
│ │ Loan Name    │ │ Bank               │    │
│ │ [Kredyt hip.]│ │ [PKO BP]           │    │
│ ├──────────────┤ ├────────────────────┤    │
│ │ Account #    │ │ Currency           │    │
│ │ [12 3456 ...]│ │ [PLN ▾]            │    │
│ ├──────────────┤ ├────────────────────┤    │
│ │ Total Amount │ │ Monthly Payment    │    │
│ │ [250 000]    │ │ [1 850]            │    │
│ ├──────────────┤ ├────────────────────┤    │
│ │ Interest %   │ │ Category           │    │
│ │ [5.5]        │ │ [mortgage ▾]       │    │
│ ├──────────────┤ ├────────────────────┤    │
│ │ Start Date   │ │ Payment Day (1-31) │    │
│ │ [2025-01-15] │ │ [15]               │    │
│ ├──────────────┤ ├────────────────────┤    │
│ │ Total        │ │ Paid Installments  │    │
│ │ Installments  │ │ [12 / 240]        │    │
│ │ [240]        │ │                    │    │
│ ├──────────────┴────────────────────┤    │
│ │ Status: [Active ▾]                │    │
│ │ Description:                       │    │
│ │ [Optional notes...]                │    │
│ └─────────────────────────────────────┘    │
└─────────────────────────────────────────────┘
```

#### Bottom: Payment Schedule (AmortizationTable)
```
┌──────────────────────────────────────────────────────┐
│ 📋 Payment Schedule   [Mark Paid] [Export CSV]      │
├──────┬──────────┬──────────┬──────────┬──────┬───────┤
│  #   │ Due Date │  Amount  │   Paid   │Status│Actions│
├──────┼──────────┼──────────┼──────────┼──────┼───────┤
│  1   │ 15.01.25 │ 1,850.00│ 1,850.00│ ✅   │ [..]  │
│  2   │ 15.02.25 │ 1,850.00│ 1,850.00│ ✅   │ [..]  │
│ ...  │   ...    │   ...    │   ...    │ ...  │  ...  │
│ 13   │ 15.01.26 │ 1,850.00│    —     │ ⏳   │ [Pay] │
│ 14   │ 15.02.26 │ 1,850.00│    —     │ ⏳   │ [Pay] │
└──────┴──────────┴──────────┴──────────┴──────┴───────┘
```

Each payment row is clickable → opens **PaymentEditDialog** to:
- Change status (paid/missed/skipped)
- Edit paid amount (if different from expected)
- Change paid date
- Add notes
- This is the **"separate edit view"** requirement!

### 7.4 Add New Loan (`/[locale]/loans/new`)

Multi-step or single-page form with:
- Same fields as POST API
- Smart defaults: paymentDay = actual day
- Preview of generated payment schedule before saving
- Auto-calculate: endDate from startDate + totalPayments

### 7.5 Settings (`/[locale]/settings`)

- Default currency
- Theme preference (light/dark/system)
- Language preference (pl/en)
- Number format preferences
- Data export (CSV/JSON)

---

## 8. UI/UX Design System

### 8.1 Color Palette

Derived from shadcn/ui CSS variables with finance-aware accents:

```css
/* Light Mode */
:root {
  --background: 0 0% 98%;          /* Off-white */
  --foreground: 222 47% 11%;        /* Dark navy text */
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;
  --primary: 221 83% 53%;           /* Blue — trust, finance */
  --primary-foreground: 210 40% 98%;
  --secondary: 215 20% 90%;
  --secondary-foreground: 222 47% 11%;
  --accent: 142 71% 45%;           /* Green — positive (paid, gains) */
  --destructive: 0 84% 60%;        /* Red — negative (missed, debt) */
  --warning: 38 92% 50%;           /* Amber — upcoming, attention */
  --muted: 210 40% 92%;
  --muted-foreground: 215 20% 50%;
  --border: 214 32% 88%;
  --ring: 221 83% 53%;
}

/* Dark Mode */
.dark {
  --background: 222 47% 6%;         /* Near-black navy */
  --foreground: 210 40% 95%;
  --card: 222 47% 9%;
  --card-foreground: 210 40% 95%;
  --primary: 217 91% 60%;
  --primary-foreground: 222 47% 11%;
  --secondary: 217 33% 17%;
  --accent: 142 71% 45%;
  --destructive: 0 72% 51%;
  --warning: 38 92% 50%;
  --muted: 217 33% 12%;
  --border: 217 33% 17%;
  --ring: 224 76% 48%;
}
```

### 8.2 Typography

- **Font**: Inter (via next/font) — clean, highly readable at all weights
- **Scale**:
  - h1: 2.25rem (36px) — page titles
  - h2: 1.5rem (24px) — section headers
  - h3: 1.25rem (20px) — card titles
  - body: 0.938rem (15px) — default
  - small: 0.813rem (13px) — metadata, labels
  - xs: 0.75rem (12px) — badges, timestamps
- **Font weights**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### 8.3 Component Styling Patterns

```
Cards:        rounded-xl, subtle shadow, border, hover:shadow-md
Buttons:      rounded-lg, transition, with focus ring
Inputs:       rounded-lg, border, focus:ring-2
Badges:       rounded-full, pill-shaped
Modals:       rounded-2xl, backdrop-blur-sm overlay
Progress:     rounded-full, gradient fill, animated
Charts:       rounded, with custom themed tooltips
```

### 8.4 UI Trends (2025-2026) To Apply

1. **Soft glassmorphism**: Semi-transparent cards with backdrop blur in dark mode
2. **Gradient accents**: Gradient progress bars, stat card left borders
3. **Micro-interactions**: Hover scale transforms, button press effects, page transitions
4. **Data density without clutter**: Cards with compact but readable stats
5. **Animated number transitions**: Count-up animations for stats
6. **Skeleton loading**: shimmer animations during loading states
7. **Mobile-first responsive**: Bottom nav on mobile, sidebar on desktop
8. **Status dot indicators**: Colored dots instead of text-only status
9. **Contextual empty states**: Friendly illustrations with clear CTA when no loans exist
10. **Frosted navbar**: Navbar with backdrop-blur on scroll

### 8.5 Responsive Breakpoints

```typescript
// tailwind.config.ts defaults
sm: '640px',   // Mobile landscape
md: '768px',   // Tablet
lg: '1024px',  // Desktop
xl: '1280px',  // Large desktop
```

- **Mobile** (<768px): Single column, bottom navigation, full-width cards, slide-in modals
- **Tablet** (768-1024px): 2-column grid, collapsible sidebar
- **Desktop** (>1024px): 3-column layouts, persistent sidebar, hover tooltips

### 8.6 Animations

- **framer-motion** for:
  - Page transitions (fade + slide up)
  - List item stagger (enter from below)
  - Stat card count-up
  - Modal/dialog scale-in
  - Progress bar width transition
- **Tailwind `animate-`** for:
  - Skeleton pulse
  - Spin loader
  - Status badge pulse (for overdue)

---

## 9. Feature Specification

### 🟢 MVP (Must Have)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 1 | Loan CRUD | P0 | Create, read, update, archive/delete loans |
| 2 | Dashboard Summary | P0 | Stats cards, progress bars, total debt |
| 3 | Payment Schedule | P0 | Auto-generated installments on loan creation |
| 4 | Payment Tracking | P0 | Mark payments as paid/missed/skipped |
| 5 | Separate Payment Edit | P0 | Click a payment row → edit dialog with all fields |
| 6 | Dark/Light Mode | P0 | next-themes with system preference detection |
| 7 | Responsive Design | P0 | Mobile + Desktop |
| 8 | i18n (PL/EN) | P0 | Full bilingual UI |

### 🔵 Phase 2 (Should Have)

| # | Feature | Priority |
|---|---------|----------|
| 9 | Charts (donut, bar, line) | P1 |
| 10 | Search + filter loans | P1 |
| 11 | CSV data export | P1 |
| 12 | Loan amortization table view | P1 |
| 13 | Multi-currency support | P1 |
| 14 | Auto-calculate remaining payments | P1 |

### 🟡 Phase 3 (Nice to Have)

| # | Feature | Priority |
|---|---------|----------|
| 15 | Loan categories/tags | P2 |
| 16 | Payment reminders ("next payment in X days") | P2 |
| 17 | Debt snowball/avalanche calculator | P2 |
| 18 | Monthly PDF report export | P2 |
| 19 | Data import (CSV from XTB, banks) | P2 |
| 20 | Keyboard shortcuts | P2 |

### 🟣 Future (Not in MVP)

- Investment portfolio tracking
- Budget tracking
- Expense categorization
- Bank API integration (via Plaid/Finicity)
- Multi-user with auth
- PWA / mobile app

---

## 10. Internationalization (i18n)

Use **next-intl** (most popular Next.js i18n solution).

### 10.1 Configuration

```typescript
// src/i18n/routing.ts
import { defineRouting } from 'next-intl/routing';
import { createSharedPathnamesNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'pl'],
  defaultLocale: 'pl',
  localePrefix: 'as-needed', // /loans or /pl/loans — '/' redirects to /pl
});
```

### 10.2 Message Files

`messages/pl.json`:
```json
{
  "common": {
    "save": "Zapisz",
    "cancel": "Anuluj",
    "delete": "Usuń",
    "edit": "Edytuj",
    "archive": "Archiwizuj",
    "search": "Szukaj...",
    "loading": "Ładowanie...",
    "noData": "Brak danych",
    "confirm": "Potwierdź",
    "back": "Powrót",
    "export": "Eksportuj"
  },
  "dashboard": {
    "title": "Panel główny",
    "totalDebt": "Łączne zadłużenie",
    "paidProgress": "Spłacono",
    "nextPayment": "Następna płatność",
    "activeLoans": "Aktywne kredyty",
    "upcomingPayments": "Nadchodzące płatności",
    "monthlyProjection": "Prognoza miesięczna"
  },
  "loans": {
    "title": "Kredyty",
    "addNew": "Dodaj kredyt",
    "editLoan": "Edytuj kredyt",
    "loanName": "Nazwa kredytu",
    "bank": "Bank",
    "accountNumber": "Numer konta",
    "totalAmount": "Kwota całkowita",
    "remainingAmount": "Pozostało do spłaty",
    "monthlyPayment": "Rata miesięczna",
    "interestRate": "Oprocentowanie",
    "startDate": "Data rozpoczęcia",
    "paymentDay": "Dzień płatności",
    "totalPayments": "Liczba rat",
    "paidPayments": "Opłacone raty",
    "status": {
      "active": "Aktywny",
      "archived": "Zarchiwizowany",
      "paid": "Spłacony",
      "defaulted": "Zaległy"
    }
  },
  "payments": {
    "title": "Płatności",
    "installment": "Rata",
    "dueDate": "Termin płatności",
    "paidDate": "Data opłacenia",
    "amount": "Kwota",
    "status": {
      "pending": "Oczekująca",
      "paid": "Opłacona",
      "missed": "Zaległa",
      "skipped": "Pominięta"
    },
    "markPaid": "Oznacz jako opłacone",
    "editPayment": "Edytuj płatność",
    "paymentCalendar": "Kalendarz płatności"
  },
  "settings": {
    "title": "Ustawienia",
    "theme": "Motyw",
    "light": "Jasny",
    "dark": "Ciemny",
    "system": "Systemowy",
    "language": "Język",
    "currency": "Waluta domyślna",
    "exportData": "Eksportuj dane"
  }
}
```

`messages/en.json` — English translation mirror.

### 10.3 Usage

```tsx
import { useTranslations } from 'next-intl';

function Dashboard() {
  const t = useTranslations('dashboard');
  return <h1>{t('title')}</h1>;
}
```

---

## 11. Testing Strategy

### 11.1 Unit Tests (Vitest)

**Services** (`tests/unit/services/`):
```typescript
// loan-service.test.ts
describe('LoanService', () => {
  describe('generatePaymentSchedule', () => {
    it('should generate correct number of payments');
    it('should calculate correct due dates');
    it('should handle end-of-month edge cases');
    it('should round last payment correctly');
  });
  
  describe('calculateRemainingAmount', () => {
    it('should subtract paid amounts from total');
    it('should return correct remaining');
  });
  
  describe('calculateProgress', () => {
    it('should return correct percentage');
    it('should return 0 for new loans');
    it('should return 100 for fully paid');
  });
});
```

**Utilities** (`tests/unit/utils.test.ts`):
- Currency formatting
- Date calculations
- Validation schemas

### 11.2 Integration Tests (Vitest + Supertest)

**API Routes** (`tests/integration/api/`):
```typescript
// loans.test.ts
describe('POST /api/loans', () => {
  it('should create a loan and generate payments');
  it('should return 400 for invalid data');
  it('should return 400 for missing required fields');
  it('should create correct number of payments');
});

describe('GET /api/loans', () => {
  it('should return all loans');
  it('should filter by status');
  it('should search by name');
  it('should paginate results');
  it('should sort correctly');
});

describe('GET /api/loans/:id', () => {
  it('should return loan with payments');
  it('should return 404 for non-existent loan');
});

describe('PUT /api/loans/:id', () => {
  it('should update loan fields');
  it('should recalculate affected payments');
  it('should return 404 for non-existent loan');
});

describe('DELETE /api/loans/:id', () => {
  it('should soft-delete (archive) loan');
  it('should hard-delete loan and cascade payments');
  it('should return 404 for non-existent loan');
});
```

### 11.3 E2E Tests (Playwright)

**Scenarios** (`tests/e2e/`):

```typescript
// loans.spec.ts
test('User can create a new loan', async () => {
  // Navigate to /loans/new
  // Fill form with valid data
  // Submit
  // See loan in list
  // Verify payments were generated
});

test('User can view loan details and see payment schedule', async () => {
  // Click on loan
  // See detail form
  // See payment table
});

test('User can edit a loan', async () => {
  // Edit name
  // Save
  // See updated name
});

test('User can mark a payment as paid', async () => {
  // Click payment row
  // Change status to paid
  // See progress update on dashboard
});

test('User can archive a loan', async () => {
  // Archive loan
  // See it in archived filter
  // Not in active list
});

test('User can delete a loan', async () => {
  // Delete with confirmation
  // Loan removed
});
```

### 11.4 Test Infrastructure

```typescript
// tests/setup.ts
import { createTestDb, clearTestDb, seedTestData } from './helpers';

beforeAll(async () => {
  await createTestDb();  // Spin up test PostgreSQL or use SQLite in-memory
  await seedTestData();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await destroyTestDb();
});
```

### 11.5 Test Configuration

```json
// vitest.config.ts
{
  "test": {
    "environment": "node",
    "globalSetup": "./tests/setup.ts",
    "testTimeout": 30000,
    "coverage": {
      "reporter": ["text", "lcov"],
      "exclude": ["src/db/migrations/**"]
    }
  }
}
```

---

## 12. Orchestrated Task Plan

### Phase 0: Project Scaffolding & Docker

| Step | Task | Est. Time |
|------|------|-----------|
| 0.1 | Initialize Next.js 15 with TypeScript + App Router | 15 min |
| 0.2 | Install all dependencies (shadcn/ui, Drizzle, tailwind, next-intl, etc.) | 10 min |
| 0.3 | Configure Tailwind CSS 4 with custom colors | 10 min |
| 0.4 | Create Dockerfile (multi-stage) + docker-compose.yml | 20 min |
| 0.5 | Create .env.example, .dockerignore, .gitignore | 5 min |
| 0.6 | Create Drizzle config (drizzle.config.ts) | 5 min |
| 0.7 | Create entrypoint script (migrate + seed on first run) | 10 min |
| 0.8 | Verify: `docker compose up` builds and starts | 15 min |
| **Total** | | **~1.5h** |

### Phase 1: Database & API

| Step | Task | Est. Time |
|------|------|-----------|
| 1.1 | Define Drizzle schema (loans + payments tables, enums, indexes, relations) | 20 min |
| 1.2 | Create Drizzle client instance (src/db/index.ts) | 5 min |
| 1.3 | Create Zod validation schemas (shared) | 15 min |
| 1.4 | Generate + run first migration | 10 min |
| 1.5 | Create seed script with sample data | 15 min |
| 1.6 | Build CRUD API: GET/POST /api/loans | 20 min |
| 1.7 | Build CRUD API: GET/PUT/DELETE /api/loans/[id] | 20 min |
| 1.8 | Build payment schedule auto-generation logic | 25 min |
| 1.9 | Build CRUD API: /api/payments routes | 20 min |
| 1.10| Build /api/stats endpoint with aggregation queries | 25 min |
| 1.11| Write integration tests for all API endpoints | 30 min |
| **Total** | | **~3.25h** |

### Phase 2: Design System & Shared Components

| Step | Task | Est. Time |
|------|------|-----------|
| 2.1 | Install and configure shadcn/ui components | 10 min |
| 2.2 | Set up next-themes with ThemeProvider | 15 min |
| 2.3 | Set up next-intl with routing + providers | 20 min |
| 2.4 | Create CSS variables color system (dark + light) | 15 min |
| 2.5 | Build AppShell layout (sidebar + topbar + content) | 30 min |
| 2.6 | Build Sidebar navigation component | 20 min |
| 2.7 | Build TopBar (theme toggle, locale switcher, search) | 15 min |
| 2.8 | Build MobileNav (bottom navigation for mobile) | 15 min |
| 2.9 | Build shared components (CurrencyDisplay, EmptyState, PageHeader, etc.) | 30 min |
| 2.10| Create framer-motion page transition wrapper | 10 min |
| **Total** | | **~3h** |

### Phase 3: Dashboard Page

| Step | Task | Est. Time |
|------|------|-----------|
| 3.1 | Build StatCard component (with count-up animation) | 20 min |
| 3.2 | Build StatsGrid (4 summary cards + data fetching) | 15 min |
| 3.3 | Build DebtOverview (progress bar per loan) | 20 min |
| 3.4 | Build LoanDistribution donut chart (by bank) | 20 min |
| 3.5 | Build MonthlyPaymentChart (bar/area chart) | 20 min |
| 3.6 | Build NearestPayments / Upcoming timeline | 20 min |
| 3.7 | Build RecentActivity feed | 15 min |
| 3.8 | Wire up useStats hook + loading/error states | 15 min |
| 3.9 | Add skeleton loading states | 15 min |
| 3.10| Responsive polish for all screen sizes | 20 min |
| **Total** | | **~3h** |

### Phase 4: Loans Feature

| Step | Task | Est. Time |
|------|------|-----------|
| 4.1 | Build LoanList component with card view | 25 min |
| 4.2 | Build LoanCard component (with progress, status badge) | 20 min |
| 4.3 | Build LoanForm component (create + edit mode) | 35 min |
| 4.4 | Build /loans/new page (add new loan flow) | 20 min |
| 4.5 | Build /loans/[id] page (detail + edit) | 30 min |
| 4.6 | Build LoanStatusBadge + color mapping | 10 min |
| 4.7 | Build LoanFilters (status tabs, search, sort) | 20 min |
| 4.8 | Build DataTable view (toggleable, sortable columns) | 25 min |
| 4.9 | Add ConfirmDialog for delete/archive actions | 10 min |
| 4.10| Build loan-specific hooks (useLoans, useLoan) | 15 min |
| 4.11| Responsive polish | 20 min |
| **Total** | | **~4h** |

### Phase 5: Payments Feature

| Step | Task | Est. Time |
|------|------|-----------|
| 5.1 | Build AmortizationTable component | 25 min |
| 5.2 | Build PaymentForm/PaymentEditDialog | 25 min |
| 5.3 | Build PaymentList component (history view) | 20 min |
| 5.4 | Build PaymentCalendar (compact calendar with dots) | 30 min |
| 5.5 | Build BulkPaymentDialog (mark multiple as paid) | 15 min |
| 5.6 | Wire up usePayments hook | 15 min |
| 5.7 | Responsive polish | 15 min |
| **Total** | | **~2.25h** |

### Phase 6: Settings & Polish

| Step | Task | Est. Time |
|------|------|-----------|
| 6.1 | Build settings page (currency, theme, language) | 20 min |
| 6.2 | Build data export (CSV/JSON) | 20 min |
| 6.3 | Add i18n labels to all translatable strings | 20 min |
| 6.4 | Verify all Polish translations | 15 min |
| 6.5 | Add error boundaries | 10 min |
| 6.6 | Add toast notifications for all mutations | 15 min |
| 6.7 | Final responsive audit | 20 min |
| 6.8 | Accessibility pass (focus, aria-labels, keyboard nav) | 20 min |
| **Total** | | **~2.25h** |

### Phase 7: Testing & Documentation

| Step | Task | Est. Time |
|------|------|-----------|
| 7.1 | Write unit tests for services | 30 min |
| 7.2 | Write unit tests for utils | 15 min |
| 7.3 | Write integration tests for all API routes | 30 min |
| 7.4 | Write E2E tests for critical paths | 40 min |
| 7.5 | Write ARCHITECTURE.md | 15 min |
| 7.6 | Write API.md | 15 min |
| 7.7 | Write DEVELOPMENT.md | 10 min |
| 7.8 | Final `docker compose up` verification | 10 min |
| **Total** | | **~2.5h** |

### 🕐 Total Estimated Time: ~21.5h

---

## 13. Future Extensions

### Architecture Extension Points

The schema and API are designed so these can be added without breaking changes:

```typescript
// Future: Savings/Budget Accounts (new table)
export const accounts = pgTable('accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'checking', 'savings', 'investment'
  balance: numeric('balance', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('PLN'),
});

// Future: Transactions (link to loans, accounts)
export const transactions = pgTable('transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  loanId: uuid('loan_id').references(() => loans.id),
  accountId: uuid('account_id').references(() => accounts.id),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  category: varchar('category', { length: 100 }),
  description: text('description'),
  date: date('date').notNull(),
});
```

### Recommended Enhancement Order

1. **Loan categories** — simple VARCHAR column + filter (1h)
2. **Budget tracking** — monthly budget per category (4h)
3. **Net worth tracker** — accounts + total assets - debts (6h)
4. **Payment reminders** — cron job + notification (2h)
5. **PDF/CSV financial reports** — monthly summary export (3h)
6. **Data import** — CSV parser for bank exports (4h)

---

## ✅ Prompt Usage Instructions

To use this prompt:

1. **Start a new chat** with your AI coding agent
2. **Copy this entire document** and paste it as the initial message
3. Say: *"Build the complete MyFinanceDashboard project based on this specification. Start with Phase 0 (scaffolding and Docker), then proceed through each phase sequentially. After each phase, verify it works before moving to the next."*
4. The AI will build the entire project with the precise structure, tech stack, features, and design specified above.

### Implementation Invariants

The AI agent generating code MUST follow these rules:

1. **TypeScript everywhere** — no `any` types, no `// @ts-ignore`
2. **Drizzle ORM** for all database queries — no raw SQL strings
3. **Zod validation** on every API route — validated before touching DB
4. **Server Components by default** — use `"use client"` only when needed (interactivity, hooks, context)
5. **All API routes return consistent JSON** — `{ data }` or `{ error }` envelope
6. **Every mutation shows a toast** — success or error notification
7. **Skeleton loading** for every page/card that fetches data
8. **i18n on every text** — no hardcoded strings in components
9. **HSL color variables** — never hardcode colors, use CSS variables
10. **Docker healthchecks** on both services
11. **Every loan creates payments** — auto-generate on POST
12. **Payments are individually editable** — separate edit dialog per payment
13. **Delete is soft (archive)** by default — UI offers "move to archive" before "permanently delete"
14. **All forms validate client-side AND server-side** with shared Zod schemas
15. **Migration runs on container start** — `drizzle-kit push` or migrate in entrypoint

---

*Document generated: 2026-07-01*
*For: MyFinanceDashboard — Personal Loan Tracking System*
*Next session: "Create the Docker app based on prompt.md"*
