import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, CardContent } from '@shared/ui';
import { useDeleteFileMutation, useFilesQuery, useUploadFileMutation } from '@units/files';
import { FileRows } from './file-rows.component';

export function FileLibrary() {
  const { t } = useTranslation();
  const filesQuery = useFilesQuery();
  const upload = useUploadFileMutation();
  const remove = useDeleteFileMutation();
  const [uploadError, setUploadError] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFiles = async (selected: FileList | null) => {
    if (!selected?.length) return;
    setUploadError(false);
    setUploadingCount(selected.length);
    try {
      for (const file of Array.from(selected)) {
        await upload.mutateAsync(file);
        setUploadingCount((count) => count - 1);
      }
    } catch {
      setUploadError(true);
      setUploadingCount(0);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-medium">{t('files.eyebrow')}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{t('files.title')}</h1>
          <p className="text-muted-foreground mt-2 text-sm">{t('files.description')}</p>
        </div>
        <label className="bg-primary text-primary-foreground inline-flex min-h-11 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold">
          {uploadingCount ? t('files.uploadingCount', { count: uploadingCount }) : t('files.upload')}
          <input
            type="file"
            multiple
            className="sr-only"
            disabled={uploadingCount > 0}
            onChange={(event) => {
              void handleFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
      </header>
      {uploadError && (
        <p role="alert" className="text-destructive text-sm">
          {t('files.uploadError')}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('files.deleteError')}
        </p>
      )}
      {filesQuery.isError && (
        <Card>
          <CardContent className="text-destructive p-5 text-sm">
            {t('files.loadError')}
          </CardContent>
        </Card>
      )}
      {filesQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">{t('files.loading')}</p>
      ) : (
        <FileRows
          files={filesQuery.data ?? []}
          deletingId={remove.isPending ? (remove.variables ?? null) : null}
          onDelete={(fileId) => remove.mutate(fileId)}
        />
      )}
      {filesQuery.isError && (
        <Button variant="outline" onClick={() => void filesQuery.refetch()}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}
