export type ObligationDocumentOwnerType = 'loan' | 'recurring_expense';

export interface ObligationDocument {
  id: string;
  ownerType: ObligationDocumentOwnerType;
  ownerId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}