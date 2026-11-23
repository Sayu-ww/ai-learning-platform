import { useState } from 'react';
import { Button, Card, CardContent } from '@shared/ui';
import { useDeleteFileMutation, useFilesQuery, useUploadFileMutation } from '@units/files';
import { FileRows } from './FileRows';

export default function FileLibraryPage() {
  const filesQuery = useFilesQuery();
  const upload = useUploadFileMutation();
  const remove = useDeleteFileMutation();
  const [uploadError, setUploadError] = useState('');
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFiles = async (selected: FileList | null) => {
    if (!selected?.length) return;
    setUploadError('');
    setUploadingCount(selected.length);
    try {
      for (const file of Array.from(selected)) {
        await upload.mutateAsync(file);
        setUploadingCount((count) => count - 1);
      }
    } catch {
      setUploadError('Upload failed. Check that the file is under 100 MB and try again.');
      setUploadingCount(0);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-medium">Your learning materials</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">My Files</h1>
          <p className="text-muted-foreground mt-2 text-sm">Private files saved to your library.</p>
        </div>
        <label className="bg-primary text-primary-foreground inline-flex min-h-11 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold">
          {uploadingCount ? `Uploading ${uploadingCount}...` : 'Upload files'}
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
          {uploadError}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="text-destructive text-sm">
          Could not delete the file.
        </p>
      )}
      {filesQuery.isError && (
        <Card>
          <CardContent className="text-destructive p-5 text-sm">
            Could not load your files.
          </CardContent>
        </Card>
      )}
      {filesQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">Loading files...</p>
      ) : (
        <FileRows
          files={filesQuery.data ?? []}
          deletingId={remove.isPending ? (remove.variables ?? null) : null}
          onDelete={(fileId) => remove.mutate(fileId)}
        />
      )}
      {filesQuery.isError && (
        <Button variant="outline" onClick={() => void filesQuery.refetch()}>
          Retry
        </Button>
      )}
    </div>
  );
}
