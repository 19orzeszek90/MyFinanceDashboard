# Contributing to MyFinanceDashboard

Thanks for your interest in contributing! 🎉

## Getting Started

1. Fork and clone the repo.
2. Install dependencies: `npm install`
3. Set up a local Postgres DB and copy `.env.example` → `.env`.
4. Run `npx drizzle-kit push` and `npm run seed`.
5. Start the dev server: `npm run dev`.

## Development Guidelines

- **Language:** Keep UI strings in `messages/*.json` (no hardcoded user-facing text).
- **Style:** Match existing Tailwind + Radix patterns. Run `npm run lint` before pushing.
- **Types:** Use Zod schemas in `src/lib/validation*.ts` for any API input.
- **Privacy:** Never send user financial data to third parties. Market-price lookups are fine (ticker only).
- **Commits:** Use clear, conventional messages (`feat:`, `fix:`, `docs:`).

## Pull Requests

- Open PRs against `main`.
- Fill in the PR template.
- Ensure CI passes.
- Link any related issue.

## Reporting Bugs

Use the issue template and include:
- Steps to reproduce
- Expected vs actual behavior
- Browser / OS / Docker version

By contributing, you agree your contributions are licensed under the MIT License.
