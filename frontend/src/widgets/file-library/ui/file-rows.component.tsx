import { CalendarDays, Trash2 } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import { FileAttachment } from '@units/files';
import type { StoredFile } from '@units/files';

interface Props {
  files: StoredFile[];
  deletingId: string | null;
  onDelete: (fileId: string) => void;
}

export function FileRows({ files, deletingId, onDelete }: Props) {
  if (!files.length) {
    return (
      <Card className="rounded-2xl">
        <CardContent className="text-muted-foreground p-8 text-center text-sm">
          Your library is empty. Upload a file to keep it here.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-h-72 space-y-3 overflow-y-auto pr-2">
      {files.map((file) => (
        <Card key={file.id} className="rounded-2xl">
          <CardContent className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <FileAttachment file={file} />
              <p className="text-muted-foreground mt-1 flex items-center gap-2 text-xs">
                <span>{formatSize(file.size)}</span>
                <CalendarDays className="size-3" />
                <time>
                  {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                    new Date(file.createdAt),
                  )}
                </time>
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${file.filename}`}
              disabled={deletingId === file.id}
              onClick={() => onDelete(file.id)}
            >
              <Trash2 className="text-destructive size-4" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
