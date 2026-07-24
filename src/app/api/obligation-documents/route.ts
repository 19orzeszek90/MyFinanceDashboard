import { and, desc, eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { db } from '@/db';
import { obligationDocuments } from '@/db/schema';
import { createStoredFileName, ensureDocumentStorageRoot, getDocumentStorageRoot } from '@/lib/document-storage';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerType = searchParams.get('ownerType');
    const ownerId = searchParams.get('ownerId');

    if (ownerType && ownerId) {
      if (ownerType !== 'loan' && ownerType !== 'recurring_expense') {
        return errorResponse('Invalid ownerType', 400, 'VALIDATION_ERROR');
      }
      if (!isValidUuid(ownerId)) {
        return errorResponse('Invalid ownerId', 400, 'VALIDATION_ERROR');
      }

      const docs = await db
        .select({
          id: obligationDocuments.id,
          ownerType: obligationDocuments.ownerType,
          ownerId: obligationDocuments.ownerId,
          fileName: obligationDocuments.fileName,
          mimeType: obligationDocuments.mimeType,
          sizeBytes: obligationDocuments.sizeBytes,
          uploadedAt: obligationDocuments.uploadedAt,
        })
        .from(obligationDocuments)
        .where(and(eq(obligationDocuments.ownerType, ownerType), eq(obligationDocuments.ownerId, ownerId)))
        .orderBy(desc(obligationDocuments.uploadedAt));

      return successResponse(docs);
    }

    const docs = await db
      .select({
        id: obligationDocuments.id,
        ownerType: obligationDocuments.ownerType,
        ownerId: obligationDocuments.ownerId,
        fileName: obligationDocuments.fileName,
        mimeType: obligationDocuments.mimeType,
        sizeBytes: obligationDocuments.sizeBytes,
        uploadedAt: obligationDocuments.uploadedAt,
      })
      .from(obligationDocuments)
      .orderBy(desc(obligationDocuments.uploadedAt));

    return successResponse(docs);
  } catch (error) {
    console.error('GET /api/obligation-documents error:', error);
    return errorResponse('Failed to fetch obligation documents', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const ownerTypeRaw = String(formData.get('ownerType') || '');
    const ownerId = String(formData.get('ownerId') || '');
    const file = formData.get('file');

    if (ownerTypeRaw !== 'loan' && ownerTypeRaw !== 'recurring_expense') {
      return errorResponse('Invalid ownerType', 400, 'VALIDATION_ERROR');
    }
    if (!isValidUuid(ownerId)) {
      return errorResponse('Invalid ownerId', 400, 'VALIDATION_ERROR');
    }
    if (!(file instanceof File)) {
      return errorResponse('Missing file', 400, 'VALIDATION_ERROR');
    }
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return errorResponse('File size must be between 1 byte and 10 MB', 400, 'VALIDATION_ERROR');
    }

    await ensureDocumentStorageRoot();
    const storedName = createStoredFileName(file.name);
    const filePath = path.join(getDocumentStorageRoot(), storedName);
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, bytes);

    const [inserted] = await db
      .insert(obligationDocuments)
      .values({
        ownerType: ownerTypeRaw,
        ownerId,
        fileName: file.name,
        storedName,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      })
      .returning({
        id: obligationDocuments.id,
        ownerType: obligationDocuments.ownerType,
        ownerId: obligationDocuments.ownerId,
        fileName: obligationDocuments.fileName,
        mimeType: obligationDocuments.mimeType,
        sizeBytes: obligationDocuments.sizeBytes,
        uploadedAt: obligationDocuments.uploadedAt,
      });

    return successResponse(inserted, 201);
  } catch (error) {
    console.error('POST /api/obligation-documents error:', error);
    return errorResponse('Failed to upload document', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
