import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { obligationDocuments } from '@/db/schema';
import { errorResponse } from '@/lib/api-utils';
import { getDocumentStorageRoot } from '@/lib/document-storage';
import { unlink, readFile } from 'node:fs/promises';
import path from 'node:path';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const [doc] = await db.select().from(obligationDocuments).where(eq(obligationDocuments.id, id));

    if (!doc) {
      return errorResponse('Document not found', 404, 'NOT_FOUND');
    }

    const absPath = path.join(getDocumentStorageRoot(), doc.storedName);
    const fileBuffer = await readFile(absPath);

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': doc.mimeType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(doc.fileName)}"`,
      },
    });
  } catch (error) {
    console.error('GET /api/obligation-documents/[id] error:', error);
    return errorResponse('Failed to download document', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(_: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const [doc] = await db.select().from(obligationDocuments).where(eq(obligationDocuments.id, id));

    if (!doc) {
      return errorResponse('Document not found', 404, 'NOT_FOUND');
    }

    await db.delete(obligationDocuments).where(eq(obligationDocuments.id, id));

    try {
      const absPath = path.join(getDocumentStorageRoot(), doc.storedName);
      await unlink(absPath);
    } catch {
      // Missing file on disk should not block metadata cleanup.
    }

    return Response.json({ data: { deleted: true } });
  } catch (error) {
    console.error('DELETE /api/obligation-documents/[id] error:', error);
    return errorResponse('Failed to delete document', 500, 'INTERNAL_ERROR');
  }
}
