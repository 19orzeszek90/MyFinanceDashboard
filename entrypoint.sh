#!/bin/sh
set -e

echo "Running database migrations..."
./node_modules/.bin/drizzle-kit push --config drizzle.config.ts

echo "Seeding demo data (if empty)..."
node scripts/seed.mjs

echo "Starting Next.js server..."
exec node server.js
