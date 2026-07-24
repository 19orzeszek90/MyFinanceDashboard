import { db } from '@/db';
import { obligationDocuments } from '@/db/schema';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { getDocumentStorageRoot } from '@/lib/document-storage';
import { desc } from 'drizzle-orm';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function GET() {
  try {
    const docs = await db
      .select()
      .from(obligationDocuments)
      .orderBy(desc(obligationDocuments.uploadedAt));

    const payload = await Promise.all(
      docs.map(async (doc) => {
        const absPath = path.join(getDocumentStorageRoot(), doc.storedName);
        try {
          const fileBuffer = await readFile(absPath);
          return {
            id: doc.id,
            ownerType: doc.ownerType,
            ownerId: doc.ownerId,
            fileName: doc.fileName,
            mimeType: doc.mimeType,
            sizeBytes: doc.sizeBytes,
            uploadedAt: doc.uploadedAt,
            contentBase64: fileBuffer.toString('base64'),
          };
        } catch {
          return {
            id: doc.id,
            ownerType: doc.ownerType,
            ownerId: doc.ownerId,
            fileName: doc.fileName,
            mimeType: doc.mimeType,
            sizeBytes: doc.sizeBytes,
            uploadedAt: doc.uploadedAt,
            contentBase64: null,
          };
        }
      })
    );

    return successResponse(payload);
  } catch (error) {
    console.error('GET /api/obligation-documents/export error:', error);
    return errorResponse('Failed to export obligation documents', 500, 'INTERNAL_ERROR');
  }
}
