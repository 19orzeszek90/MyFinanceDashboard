import { pgEnum, pgTable, uuid, varchar, integer, timestamp, index } from 'drizzle-orm/pg-core';

export const obligationDocumentOwnerTypeEnum = pgEnum('obligation_document_owner_type', ['loan', 'recurring_expense']);

export const obligationDocuments = pgTable('obligation_documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerType: obligationDocumentOwnerTypeEnum('owner_type').notNull(),
  ownerId: uuid('owner_id').notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  storedName: varchar('stored_name', { length: 255 }).notNull(),
  mimeType: varchar('mime_type', { length: 150 }).notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  uploadedAt: timestamp('uploaded_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  ownerIdx: index('obligation_documents_owner_idx').on(table.ownerType, table.ownerId),
}));

export type ObligationDocument = typeof obligationDocuments.$inferSelect;
export type NewObligationDocument = typeof obligationDocuments.$inferInsert;