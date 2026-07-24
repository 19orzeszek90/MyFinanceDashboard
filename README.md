# 💰 MyFinanceDashboard

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Docker Ready](https://img.shields.io/badge/Docker-ready-blue)](https://www.docker.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

A **self-hosted, privacy-first personal finance dashboard** for tracking loans, recurring obligations, and savings — including real-time ETF/stock valuations fetched from public market data (Yahoo Finance + NBP exchange rates). No account required, no data leaves your server.

> 🔒 **Your money data stays with you.** Everything runs locally in Docker. No telemetry, no third-party analytics, no cloud sync.

---

## ✨ Features

| Module | What it does |
|--------|--------------|
| **📊 Dashboard** | Consolidated view: debt overview, fixed-cost trend (last 6 months), savings goals progress, budget 50/30/20, upcoming payments. |
| **💳 Loans** | Track multiple loans with installments, mark payments, monitor remaining balance and due dates. |
| **🔁 Obligations** | Recurring expenses (subscriptions, bills) with calendar-aware projection of upcoming costs. |
| **🏦 Savings** | Manual accounts (cash, IKE) **and** instruments (ETFs/stocks). Live prices via Yahoo Finance + NBP FX, auto-computed portfolio value. |
| **🎯 Savings Goals** | Set targets, link to your savings total (optionally incl. pension), watch progress bars fill up. |
| **📈 Cost Trend** | Historical reconstruction of your monthly fixed costs — see if you're spending more or less over time. |
| **🌍 i18n** | Polish & English UI out of the box. Easy to add more locales. |
| **📱 Responsive** | Works on laptop and phone. Mobile bottom-nav, desktop sidebar. |

### Roadmap
Planned and in-progress features live in [`features_to_be_implemented.md`](features_to_be_implemented.md):
- 🧾 Second tax threshold tracker (Polish PIT 12% / 32%)
- 🗓️ Unified obligations calendar
- 🔔 "Due in 3 days" reminders (in-app + optional Telegram)
- 🔐 Authentication (Logto or simple password)
- 📄 Document vault for obligation receipts

---

## 🚀 Quick Start (Docker — recommended)

```bash
# 1. Clone
git clone https://github.com/your-username/MyFinanceDashboard.git
cd MyFinanceDashboard

# 2. Configure environment
cp .env.example .env
# (edit .env if you want a different DB password — default works out of the box)

# 3. Run
docker compose up -d

# 4. Open
# App:    http://localhost:4044
# API:    http://localhost:4044/api
```

That's it — the container runs `drizzle-kit push` (creates schema), seeds demo data if empty, and starts the server. 🎉

### Stop / Restart
```bash
docker compose down          # stop (keeps data in volume)
docker compose down -v       # stop AND delete database volume
docker compose up -d --build # rebuild after code changes
```

---

## 🛠️ Local Development

Requires **Node.js 22+** and a **PostgreSQL 16+** database.

```bash
# Install
npm install

# Database
cp .env.example .env
# point DATABASE_URL at your Postgres instance
npx drizzle-kit push   # create schema
npm run seed           # optional demo data

# Dev server (hot reload)
npm run dev           # http://localhost:3000

# Production build
npm run build
npm run start
```

### Scripts
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build (standalone output) |
| `npm run lint` | Lint |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests (Playwright) |
| `npm run db:push` | Push schema to DB (Drizzle) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed` | Seed demo data |

---

## 🧱 Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, React 19, Standalone output)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4 + Radix UI + Framer Motion
- **Charts:** Recharts
- **Database:** PostgreSQL + [Drizzle ORM](https://orm.drizzle.team/)
- **i18n:** next-intl (PL / EN)
- **Market Data:** Yahoo Finance (via `query1.finance.yahoo.com`) + NBP FX rates
- **Deploy:** Docker / Docker Compose

---

## 📁 Project Structure

```
src/
├── app/[locale]/        # Localized pages (dashboard, loans, savings, obligations, tax)
├── app/api/            # REST API routes
├── components/         # UI (dashboard, loans, savings, obligations, charts, layout)
├── db/                 # Drizzle schema + migrations
├── services/           # Business logic (stats, savings, savings-goals, market prices)
├── hooks/              # Data-fetching hooks
├── lib/                # Validation (Zod), utils, constants
├── i18n/               # next-intl config
├── types/              # Shared types
messages/               # Translation files (pl.json, en.json)
scripts/                # Seed script
```

---

## 🔐 Privacy & Security

- **No external accounts.** The app has no login by default — it's meant to run on your private network/VPN.
- **No data leaves your server** except market price lookups (ticker symbol → public quote). No portfolio data is sent anywhere.
- **Secrets stay local.** `.env` is git-ignored. Only `.env.example` is committed.
- For public exposure, put it behind a reverse proxy (Trailing-Slash-free) + add authentication (see Roadmap).

---

## 🤝 Contributing

Contributions are welcome! 🙌

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing`)
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) and use the PR/issue templates.

---

## 📝 License

[MIT](LICENSE) © MyFinanceDashboard

---

## ⭐ Show your support

If this project helps you, give it a ⭐ — it helps others discover it!
