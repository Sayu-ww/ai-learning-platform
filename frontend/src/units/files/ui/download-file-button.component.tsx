import { Download, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { downloadFile } from '../lib/download-file.util';

interface Props {
  fileId: string;
  filename: string;
  compact?: boolean;
}

export function DownloadFileButton({ fileId, filename, compact = false }: Props) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    setHasError(false);
    try {
      await downloadFile(fileId, filename);
    } catch {
      setHasError(true);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={() => void handleDownload()}
        disabled={isDownloading}
        className="text-primary inline-flex min-h-8 max-w-full items-center gap-2 text-left text-xs font-medium hover:underline disabled:opacity-60"
      >
        {isDownloading ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Download className="size-3.5" />
        )}
        <span className={compact ? 'truncate' : 'break-all'}>{filename}</span>
      </button>
      {hasError && (
        <span role="alert" className="text-destructive text-xs">
          Download failed.
        </span>
      )}
    </span>
  );
}
