# Stage 1: Install dependencies
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production && \
    cp -R node_modules /app/node_modules_prod && \
    npm ci

# Stage 2: Build the application
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig.json next.config.ts postcss.config.mjs drizzle.config.ts ./
COPY messages/ ./messages/
COPY src/ ./src/
COPY public/ ./public/

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npx drizzle-kit generate && \
    npm run build

# Stage 3: Production runner
FROM node:22-alpine AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

RUN mkdir -p /app/storage/obligation-documents && \
    chown -R nextjs:nodejs /app/storage

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --chown=nextjs:nodejs --from=deps /app/node_modules_prod ./node_modules
COPY --chown=nextjs:nodejs --from=builder /app/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs --from=builder /app/public ./public
COPY --chown=nextjs:nodejs --from=builder /app/messages ./messages
COPY --chown=nextjs:nodejs --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --chown=nextjs:nodejs --from=builder /app/src/db ./src/db
COPY --chown=nextjs:nodejs --from=builder /app/src/db/migrations ./src/db/migrations
COPY --chown=nextjs:nodejs scripts/ ./scripts/
COPY --chown=nextjs:nodejs entrypoint.sh ./entrypoint.sh

RUN chmod +x ./entrypoint.sh

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=8s \
  CMD wget --no-verbose --tries=1 --spider -q http://0.0.0.0:3000/api/loans || exit 1

ENTRYPOINT ["./entrypoint.sh"]
