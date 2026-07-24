'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Paperclip, Trash2, Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { ObligationDocument, ObligationDocumentOwnerType } from '@/types/obligation-document';

interface ObligationDocumentsPanelProps {
  ownerType: ObligationDocumentOwnerType;
  ownerId: string;
  defaultOpen?: boolean;
  title?: string;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ObligationDocumentsPanel({ ownerType, ownerId, defaultOpen = false, title }: ObligationDocumentsPanelProps) {
  const t = useTranslations('documents');
  const tc = useTranslations('common');

  const [open, setOpen] = useState(defaultOpen);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showUploadArea, setShowUploadArea] = useState(false);
  const [docs, setDocs] = useState<ObligationDocument[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ ownerType, ownerId });
      const res = await fetch(`/api/obligation-documents?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch documents');
      const json = await res.json();
      const nextDocs = json.data || [];
      setDocs(nextDocs);
      setShowUploadArea(nextDocs.length === 0);
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setLoading(false);
    }
  }, [ownerId, ownerType, tc]);

  useEffect(() => {
    if (open) {
      fetchDocs();
    }
  }, [open, fetchDocs]);

  const uploadFiles = useCallback(async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.set('ownerType', ownerType);
        fd.set('ownerId', ownerId);
        fd.set('file', file);

        const res = await fetch('/api/obligation-documents', {
          method: 'POST',
          body: fd,
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error?.message || 'Upload failed');
        }
      }
      toast.success(t('uploaded'));
      await fetchDocs();
      setShowUploadArea(false);
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }, [fetchDocs, ownerId, ownerType, t, tc]);

  const onDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const files = Array.from(event.dataTransfer.files || []);
    await uploadFiles(files);
  }, [uploadFiles]);

  const handleDelete = useCallback(async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/obligation-documents/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || 'Delete failed');
      }
      setDocs((prev) => prev.filter((d) => d.id !== id));
      toast.success(t('deleted'));
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setDeletingId(null);
    }
  }, [t, tc]);

  const content = useMemo(() => {
    if (loading) return <p className="text-xs text-muted-foreground">{tc('loading')}</p>;
    if (!docs.length) return <p className="text-xs text-muted-foreground">{t('empty')}</p>;

    return (
      <ul className="space-y-2">
        {docs.map((doc) => (
          <li key={doc.id} className="flex items-center justify-between rounded-lg border border-border/70 bg-background px-3 py-2">
            <div className="min-w-0 pr-2">
              <p className="truncate text-sm font-medium text-foreground">{doc.fileName}</p>
              <p className="text-xs text-muted-foreground">{formatBytes(doc.sizeBytes)}</p>
            </div>
            <div className="flex items-center gap-1">
              <a
                href={`/api/obligation-documents/${doc.id}`}
                className="rounded p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title={t('download')}
              >
                <FileText className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId === doc.id}
                className="rounded p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive disabled:opacity-50"
                title={tc('delete')}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    );
  }, [deletingId, docs, handleDelete, loading, t, tc]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <Paperclip className="h-4 w-4" />
          {title || t('title')}
        </span>
        <span className="text-xs text-muted-foreground">
          {open ? t('hide') : t('show')}
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {docs.length > 0 && !showUploadArea && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowUploadArea(true)}
                className="rounded-md border border-input px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
              >
                {t('uploadMore')}
              </button>
            </div>
          )}

          {showUploadArea && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={`rounded-lg border border-dashed p-4 text-center transition-colors ${dragOver ? 'border-primary bg-primary/5' : 'border-input bg-background'}`}
            >
              <Upload className="mx-auto mb-2 h-4 w-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">{t('dropHint')}</p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="rounded-md border border-input px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  {uploading ? tc('loading') : t('chooseFiles')}
                </button>
                {docs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowUploadArea(false)}
                    className="rounded-md border border-input px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted"
                  >
                    {tc('cancel')}
                  </button>
                )}
              </div>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  await uploadFiles(files);
                }}
              />
            </div>
          )}

          {content}
        </div>
      )}
    </div>
  );
}
