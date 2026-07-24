import { NextResponse } from 'next/server';

export function successResponse<T>(data: T, status: number = 200, meta?: { total: number; limit: number; offset: number }) {
  return NextResponse.json({ data, ...(meta ? { meta } : {}) }, { status });
}

export function errorResponse(
  message: string,
  status: number = 400,
  code: string = 'BAD_REQUEST',
  details?: Record<string, string[]>
) {
  return NextResponse.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status }
  );
}

export function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}