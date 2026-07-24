import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const ROOT = process.env.DOCUMENT_STORAGE_DIR || path.join(process.cwd(), 'storage', 'obligation-documents');

export function getDocumentStorageRoot() {
  return ROOT;
}

export async function ensureDocumentStorageRoot() {
  await mkdir(ROOT, { recursive: true });
}

export function safeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 200) || 'file';
}

export function createStoredFileName(fileName: string) {
  return `${Date.now()}-${randomUUID()}-${safeFileName(fileName)}`;
}
