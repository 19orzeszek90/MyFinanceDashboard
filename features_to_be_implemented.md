# Features To Be Implemented
New idea: 
1) https://github.com/logto-io/logto
2) https://github.com/tauri-apps/tauri

## Status Snapshot

### Already Implemented
- Loan bank account number is visible on the loan detail page.
- Loan bank account number can be copied to clipboard.
- Loan search now also matches account number.
- `Payments` has been replaced in navigation by `Obligations`.
- `Obligations` now contains two main areas:
  - recurring expenses
  - loan installments
- Recurring expenses now exist as a separate database model and API resource.
- Recurring expenses can be created, edited, listed, exported, imported, and deleted.
- Recurring expense form supports:
  - status
  - autopay
  - indefinite / no end date
  - vendor suggestions from existing records
  - category suggestions from existing records
- Dashboard now includes recurring monthly costs.
- Dashboard now includes total fixed monthly costs.
- Monthly projection now includes both:
  - loan obligations
  - recurring expenses
- Obligations page now includes a bottom monthly summary for:
  - loans due this month
  - recurring costs due this month
  - a combined line matching dashboard totals
- App branding now includes a custom sidebar logo and favicon.
- Docker build pipeline was improved to avoid the slow recursive ownership step during image build.
- Dashboard top KPI order now starts with: Free Money, Free Money Per Day, Available Funds.
- Loan creation is now unified to in-page popup on the Loans list (same interaction style as recurring obligations popup).
- Local obligation document vault is implemented:
  - drag-and-drop upload,
  - per-loan and per-recurring-expense file lists,
  - secure download/delete,
  - persistent local storage in Docker volume,
  - export/import backup coverage for document files.

### Partially Implemented
- Fixed-cost overview is started on the dashboard.
- Obligations concept is in place, but the recurring-expense calendar/list is not yet unified with loan installments in one true combined timeline.
- Monthly total cost projection exists, but visual differentiation between loan and recurring portions is still tooltip-based rather than fully chart-stacked.
- Budget planning direction is now clarified, and bucket-based reporting is now active.
- Monthly income inputs and initial 50/30/20 target comparison are now available, but still need richer guidance and trend views.

### Newly Implemented
- Available Funds manual snapshot field.
- Upcoming unpaid this month calculation (pending loan installments due this month + recurring costs due this month).
- Free Money this month calculation (Available Funds - Upcoming Unpaid This Month).
- Dashboard cards for Available Funds, Upcoming Unpaid This Month, and Free Money This Month.
- Obligations page summary that explains the dashboard's monthly-unpaid numbers.
- Sidebar logo and favicon aligned with app theme.
- Salary day setting with dashboard `days until salary` and `free money per day` calculations.
- Dashboard `+ Add` menu with direct list-page add actions:
  - Add loan -> Loans popup
  - Add obligation -> Obligations popup

### Not Implemented Yet
- combined obligations calendar across both data sources
- full 50/30/20 budgeting against income targets

## Product Direction

Evolve the app from a loan tracker into a personal fixed-costs and obligations dashboard.

Primary goal:
- See all recurring monthly obligations in one place.
- See current debt progress clearly.
- See how much money is left for savings and wants using the 50/30/20 rule.
- Keep supporting documentation locally and offline.

## Important Current-State Note

The loan bank account number already exists in the app model and form.

Already present:
- Loan schema includes `accountNumber`.
- Loan form already supports `accountNumber`.

So this is not a new backend feature. It is mainly a UX and visibility improvement.

## Recommendation

Do not fully remove loan payments.

Better approach:
- Rename the current `Payments` area to `Obligations` or `Monthly Costs`.
- Keep loan installment logic as one obligation source.
- Add recurring non-loan expenses as a second obligation source.

Why this is better:
- Loan schedules are already implemented and useful.
- Non-loan fixed costs have different rules than installment schedules.
- A merged UI can show everything in one monthly view without losing debt features.

## Phase 1: Quick Wins

### 1. Expose Bank Account Number Better

Goal:
- Make it easier to find the correct bank account number when paying a loan from email or banking.

Suggested changes:
- Show account number on the loan detail page.
- Add a copy-to-clipboard button.
- Optionally show masked view by default with reveal action.
- Add account number to search/filter so you can find a loan by pasted number fragment.
- Add a dedicated section: `Payment details` or `Bank transfer details`.

Implementation impact:
- Mostly UI.
- No schema change required unless you want extra bank-transfer metadata later.

Nice extension:
- Add transfer title / reference field per loan.
- Add recipient name override if different from bank name.

Status:
- Done: account number is visible on loan detail page.
- Done: copy-to-clipboard action exists.
- Done: account number is searchable.
- Next improvement: add transfer title / payment reference.

### 2. Rename `Payments` To `Obligations`

Goal:
- Make the app reflect the broader purpose beyond loans.

Suggested changes:
- Update navigation labels.
- Update page headings.
- Split the page into tabs:
  - `Loan installments`
  - `Recurring expenses`
  - `Calendar`

Implementation impact:
- Mostly routing labels and UI composition.
- The current payment calendar and list can be reused.

Status:
- Done: navigation now uses `Obligations`.
- Done: obligations page contains both loan installments and recurring expenses.
- Next improvement: build a true merged obligations timeline instead of separate sections.

## Phase 2: Recurring Expenses MVP

### 3. Add Non-Loan Monthly Costs

Goal:
- Track fixed living costs such as rent, phone, internet, insurance, subscriptions, and utilities.

Recommended new entity:
- `recurring_expenses`

Suggested fields:
- `id`
- `name`
- `category`
- `budgetBucket` needs/wants/savings
- `amount`
- `currency`
- `dueDay`
- `startDate`
- `endDate` nullable
- `isAutopay`
- `status` active/paused/archived
- `vendor`
- `accountNumber` nullable
- `notes`
- `createdAt`
- `updatedAt`

Suggested categories:
- housing
- utilities
- telecom
- subscriptions
- insurance
- transport
- education
- family
- other

UX ideas:
- Simple list view with next due date and monthly amount.
- Calendar view merged with loan installments.
- Option for automatically generating monthly occurrences.

Important design choice:
- Do not force recurring expenses into the loan payments table.
- Keep them separate in the database.
- Merge them in the UI and monthly analytics layer.
- Do not model recurring expenses as fully tracked payment transactions for now.

Why:
- Loan installments have installment numbers, debt progress, and remaining balance.
- Recurring expenses are open-ended and usually do not have a payoff horizon.
- Manual transaction tracking would add too much maintenance for the current goal.
- Budget buckets provide useful planning value with much less friction.

Status:
- Done: recurring expenses are implemented as a separate resource.
- Done: recurring expenses have schema, API, form, list, import/export support.
- Done: vendor and category autosuggestions are based on existing DB records.
- Done: indefinite recurring expenses are supported.
- Done: recurring expenses now support `Needs / Wants / Savings` classification.
- Done: dashboard now aggregates fixed monthly costs into `Needs / Wants / Savings`, with loans counted automatically as `Needs`.
- Done: monthly income inputs and first-pass 50/30/20 dashboard guidance are available.
- Done: available funds and free-money monthly safety view are available without transaction tracking.
- Done: obligations page now explains the same monthly-unpaid summary shown on dashboard.
- Next improvement: compare bucket totals against monthly income targets with stronger guidance and trend views.

## Phase 3: Monthly Budget Engine

### 4. Build Fixed-Costs Overview

Goal:
- See monthly obligations at a glance.

Suggested dashboard cards:
- Total monthly fixed costs
- Loan installments due this month
- Recurring expenses due this month
- Total committed spending this month
- Remaining free cash after fixed costs

Suggested charts:
- Fixed costs by category
- Loan costs vs living costs
- Next 3 months commitment forecast

Status:
- Done: recurring costs amount is shown on the dashboard.
- Done: total fixed costs box is shown on the dashboard.
- Done: monthly projection includes both loans and recurring costs.
- Done: monthly unpaid summary is visible on Obligations with detail context.
- Next improvement: split the chart visually into stacked loan vs recurring segments.
- Next improvement: add category breakdown for recurring costs.

### 5. Add 50/30/20 Budget Planning

Goal:
- Show how much can go to needs, wants, and savings.

Recommended new settings/input:
- Monthly net income
- Optional second income source
- Optional irregular income buffer

Suggested calculations:
- Needs target = 50% of net income
- Wants target = 30% of net income
- Savings target = 20% of net income

Suggested derived values:
- Actual needs spent
- Actual fixed needs committed
- Savings capacity left this month
- Wants capacity left this month
- Over-budget warnings

Recommended rules:
- Loan installments and rent count as `needs` by default.
- Phone/internet usually count as `needs`.
- User can override category classification manually.

Updated implementation approach:
- Loans are automatically classified as `Needs`.
- Each recurring expense gets a `budgetBucket` field:
  - `Needs`
  - `Wants`
  - `Savings`
- Dashboard should aggregate monthly fixed costs into these buckets.
- This enables 50/30/20 analysis without tracking each payment manually.

Suggested dashboard section:
- `Budget Rule (50/30/20)`
- Progress bars for Needs / Wants / Savings
- Amount left in each bucket this month

Status:
- Done: monthly income inputs are available in Settings.
- Done: dashboard includes a 50/30/20 section with per-bucket targets, current amounts, and remaining/over-target values.
- Done: available funds and free-money monthly safety view are available without transaction tracking.
- Done: current branding now better matches the app with a dedicated logo and favicon.
- Next improvement: add stronger guidance (recommendations when over target, monthly trends, and historical comparison).
- Recurring-expense payment transaction tracking is intentionally postponed.

## Phase 4: Local Document Vault

### 6. Loan And Expense Documents

Goal:
- Store PDFs, images, and other loan-related documents locally and offline.

Suggested use cases:
- Loan agreements
- Repayment schedules from bank
- Insurance documents
- Rent agreements
- Utility bills
- Screenshots of confirmations

Recommended architecture:
- Add a `documents` table for metadata.
- Store actual files in a local Docker-mounted volume, not in the database.

Suggested document fields:
- `id`
- `ownerType` loan/expense/general
- `ownerId`
- `originalName`
- `mimeType`
- `sizeBytes`
- `storagePath`
- `documentType`
- `notes`
- `createdAt`

Recommended storage path example:
- `/data/documents/...`

Security recommendations for a local-first setup:
- Store files outside public web root.
- Serve documents only through authenticated API route.
- Restrict file types and file size.
- Sanitize filenames.
- Consider optional ZIP export / backup feature.

Possible later enhancement:
- Encrypt files at rest with a local master password.

## Phase 5: Monthly Operating Workflow

### 7. Make The App Useful For Real Monthly Life

Suggested recurring monthly workflow:
1. Open dashboard at start of month.
2. See total fixed obligations due this month.
3. See loan obligations and recurring living costs together.
4. Review the split between Needs / Wants / Savings.
5. Review remaining savings and wants budget.

Supporting features:
- Month filter
- Overdue indicator
- Upcoming in next 7 days
- Manual notes for unusual months

## Recommended Information Architecture

### Dashboard
- Net income
- Fixed monthly costs
- Debt progress
- 50/30/20 budget status
- Upcoming obligations

### Loans
- Existing loan management
- Bank transfer details
- Documents tab
- Payment schedule tab

### Obligations
- Loan installments
- Recurring expenses
- Unified calendar
- Unified monthly list

### Settings
- Default currency
- Net income
- Budget rule configuration
- Backup/export/import
- Local documents storage settings

## Suggested Delivery Order

### Sprint 1
- Improve visibility of loan account number
- Add copy action
- Rename `Payments` to `Obligations`
- Prepare UI structure for multiple obligation types

Status:
- Completed.

### Sprint 2
- Add recurring expenses schema, API, and UI
- Add recurring expenses list and edit form
- Merge recurring expenses into monthly calendar/list

Status:
- Mostly completed.
- Remaining work:
  - merged combined calendar/list across both obligation types
  - optional unified obligations month view

### Sprint 3
- Add monthly fixed-cost summary dashboard widgets
- Add net income setting
- Add 50/30/20 calculations and progress view
- Add `Needs / Wants / Savings` classification for recurring expenses
- Treat loans as automatic `Needs`
- Add budget-bucket charting

Status:
- Mostly completed.
- Done:
  - net income settings,
  - recurring-expense `Needs / Wants / Savings` field,
  - 50/30/20 calculations and dashboard sections,
  - available funds + free money and free money per day safety metrics.
- Remaining:
  - stronger recommendation layer and trend/history visualization,
  - richer bucket-level charting and month-over-month comparison.

### Sprint 4
- Add local document upload and attachment system
- Attach documents to loans and recurring expenses
- Add export/backup flow for documents and metadata

Status:
- Implemented (MVP).
- Next hardening improvements:
  - optional file type policy per environment,
  - optional at-rest encryption,
  - optional document previews.

## Strong Recommendations

### Keep loan schedules separate from recurring expenses in the database
- They behave differently.
- They can still be shown together in UI.

### Treat documents as local file storage with metadata records
- Better for offline use.
- Better than storing binaries in Postgres.

### Make budgeting configurable
- 50/30/20 should be default, not hardcoded forever.
- Some users may prefer 60/20/20 or custom buckets later.

### Avoid full transaction bookkeeping unless it becomes necessary
- Current goal is planning and visibility, not manual accounting.
- Tracking every recurring payment adds friction.
- Bucket-based classification provides a better value-to-effort ratio for now.

## Optional Future Ideas

- Email-like quick search by bank account number, bank name, transfer title, or vendor
- Reminders for obligations due in 3 days
- Attach invoice image to a recurring expense occurrence
- Monthly trend of fixed costs increasing or decreasing
- Savings goals linked to free monthly cash
- Planned large purchases in `wants`
- Simple household mode with shared expenses

## To Be Taken Into Consideration

---

### 1) Logto — https://github.com/logto-io/logto

**Typ**: Otwartoźródłowa platforma zarządzania tożsamością (CIAM — Customer Identity & Access Management)

**Co oferuje**:
- Autoryzacja OAuth 2.0 / OIDC / SAML — gotowe flowy logowania
- Rejestracja i logowanie użytkowników z gotowym UI (hosted lub embed)
- Social login (Google, GitHub, Apple, Discord, Facebook itd.)
- Logowanie bezhasłem (Magic Link, kod SMS/email)
- MFA (Multi-Factor Authentication)
- RBAC (Role-Based Access Control)
- Zarządzanie organizacjami (tenantami) — przyda się do trybu rodzinnego
- Audit log (kto i kiedy się logował, zmieniał hasło itd.)
- Self-hosted przez Docker (własna kontrola danych)
- Webhooki i API do integracji

**Możliwe zastosowanie w MyFinanceDashboard**:

| Obszar | Jak Logto pomoże |
|---------|------------------|
| Uwierzytelnianie | Zastąpi obecny brak logowania → bezpieczny dostęp z telefonu i komputera |
| Social login | Login przez Google/GitHub — wygoda, brak zapamiętywania kolejnego hasła |
| MFA | Dodatkowa warstwa bezpieczeństwa dla wrażliwych danych finansowych |
| Multi-tenant | Tryb rodzinny/wspólny — każde konto ma własne kredyty i wydatki |
| Audit log | Ślad zdarzeń — kto modyfikował dane finansowe |
| Self-hosted | Zgodność z zasadą "local AI only" — dane zostają na własnym serwerze |

**Koszty / Złożoność**:
- Open source (MIT license) — brak opłat licencyjnych
- Wymaga osobnego kontenera Docker (PostgreSQL + Logto Core)
- Konieczność konfiguracji endpointów OIDC i callbacków
- Trzeba obsłużyć refresh token + session w Next.js (middleware)

**Rekomendacja**: ✅ **Warte rozważenia** — zwłaszcza jeśli w przyszłości planujemy tryb rodzinny lub dostęp przez internet (Tailscale). Na razie nie priorytet, bo aplikacja jest lokalna (localhost), więc auth nie jest krytyczny.

**Notatka implementacyjna** (na przyszłość):
- Uruchomić Logto jako osobny serwis w `docker-compose.yml`
- Połączyć przez NextAuth.js lub custom middleware Next.js
- Przechowywać session w httpOnly cookie
- Dla dostępu lokalnego (localhost) → auth może być opcjonalny

---

### 2) Tauri — https://github.com/tauri-apps/tauri

**Typ**: Framework do budowy natywnych aplikacji desktopowych z użyciem webowych technologii (HTML/CSS/JS/React) i backendu w Ruście

**Co oferuje**:
- Natywny desktop (Windows, macOS, Linux) z webowym frontendem
- Bardzo mały rozmiar binary (kilka MB vs Electron ~100MB+)
- Niskie zużycie RAM (backend Rust, nie V8/Node.js)
- Pełny dostęp do API systemowych (file system, powiadomienia, system tray, skróty klawiszowe, auto-start)
- Możliwość komunikacji frontend ↔ Rust (komendy invoke)
- Tauri v2 — wsparcie dla pluginów (uprawnienia, domena)
- Możliwość spakowania istniejącej aplikacji Next.js jako frontend

**Możliwe zastosowanie w MyFinanceDashboard**:

| Obszar | Jak Tauri pomoże |
|--------|------------------|
| Desktop app | Zamiana web UI → natywna aplikacja desktopowa z ikoną w tray |
| Powiadomienia | Native system notifications o zbliżających się ratach (niezależnie od otwartej przeglądarki) |
| System tray | Szybki podgląd długu / najbliższej raty z tray menu |
| Auto-start | Aplikacja startuje z systemem, serwer Docker i UI dostępne od razu |
| Offline-first | Backend Rust może cachować dane lokalnie, działać bez Postgresa dla quick look |
| File system | Lepsza obsługa dokumentów niż przez web API (drag & drop z pulpitu, zapis lokalny) |
| Bezpieczeństwo | Frontend web w webview + backend Rust → izolacja danych finansowych od przeglądarki |

**Architektura integracji z obecnym stackiem** (Next.js + Docker):

```
┌─────────────────────────────────────────────────┐
│  Tauri Desktop App                               │
│  ┌─────────────────────┐  ┌──────────────────┐  │
│  │ WebView (Next.js UI) │  │ Rust Backend      │  │
│  │ localhost:4044       │  │ - powiadomienia   │  │
│  │ - dashboard          │  │ - tray menu       │  │
│  │ - kredyty            │  │ - auto-start      │  │
│  │ - wydatki            │  │ - file system     │  │
│  │ - dokumenty          │  └──────────────────┘  │
│  └──────────┬──────────┘                         │
│             │ HTTP (fetch)                       │
│             ▼                                    │
│  ┌─────────────────────┐                         │
│  │ Docker Stack         │                        │
│  │ - Next.js (API)      │                        │
│  │ - PostgreSQL          │                        │
│  │ - Volume dokumenty    │                        │
│  └─────────────────────┘                         │
└─────────────────────────────────────────────────┘
```

**Jak to zrobić**:
1. Stworzyć nowy projekt Tauri obok istniejącego `myfinancedashboard`
2. Frontend Tauri to po prostu WebView wskazujący na `http://localhost:4044`
3. Rust backend dodaje: tray menu, powiadomienia, auto-start
4. Tauri v2 używa uprawnień (capabilities) do kontroli dostępu do API
5. Docker stack uruchamia się w tle (lub jako usługa systemd)
6. Tauri app łączy się z lokalnym serwerem przez HTTP

**Koszty / Złożoność**:
- Open source (Apache 2.0 / MIT)
- Wymaga Rust toolchain (rustc, cargo)
- Trzeba skonfigurować Tauri v2 (capabilities, plugins)
- Packaging: `.deb`, `.AppImage`, `.dmg`, `.msi`
- CI/CD: GitHub Actions do budowania artifactów na wszystkie platformy

**Rekomendacja**: ✅ **Bardzo warte rozważenia** dla docelowej wersji desktopowej. Na razie za wcześnie (najpierw dokończyć funkcje web). Idealny kierunek: po fazie web MVP → desktop Tauri jako delivery format.

---

### Podsumowanie

| Narzędzie | Priorytet | Kiedy |
|-----------|-----------|-------|
| Logto | Niski | Przyszłość: tryb rodzinny / dostęp przez Tailscale |
| Tauri | Średni | Po stabilnym web MVP → pakowanie jako desktop app |

**Decyzja na teraz**: Odrzucić oba — skupić się na dokończeniu web features. Notatka służy jako roadmapa na później.

## Best Next Step

1. Add monthly net income and budget settings.
2. Add `Needs / Wants / Savings` classification to recurring expenses.
3. Build 50/30/20 calculations and dashboard cards.
4. Add bucket-based graphs and percentages, with loans counted automatically as `Needs`.
5. Merge loans and recurring expenses into one real obligations timeline/calendar.
5. Add local document storage.

This order gives the biggest practical value without discarding the good parts already implemented.

## Immediate Next Plan

### Next Priority
- Add net income input in settings.
- Add recurring-expense `Needs / Wants / Savings` field.
- Add dashboard budgeting section for 50/30/20.
- Show:
  - needs target
  - wants target
  - savings target
  - amount still free this month
- Count loans automatically as `Needs` in all budget summaries.

### After That
- Add unified obligations calendar and monthly list.
- Add bucket-based graphs and category-level analysis.
- Add documents for loans and recurring expenses.
