import { useEffect, useState } from 'react';
import { File as FileIcon } from 'lucide-react';
import { useFileBlobQuery } from '../service/files-query';

interface Props {
  fileId: string;
  filename: string;
  mimeType: string;
}

export function FilePreview({ fileId, filename, mimeType }: Props) {
  const isImage = mimeType.startsWith('image/');
  const preview = useFileBlobQuery(fileId, isImage);
  const [imageUrl, setImageUrl] = useState<string>();

  useEffect(() => {
    if (!preview.data || !isImage) {
      setImageUrl(undefined);
      return;
    }

    const url = URL.createObjectURL(preview.data);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [isImage, preview.data]);

  if (!isImage) {
    return (
      <span className="bg-muted text-muted-foreground grid size-10 shrink-0 place-items-center rounded-lg">
        <FileIcon className="size-5" />
      </span>
    );
  }
  if (preview.isError) {
    return <span className="text-muted-foreground text-xs">Preview unavailable</span>;
  }
  if (!imageUrl) {
    return (
      <span className="bg-muted block h-24 w-full animate-pulse rounded-lg" role="status">
        Loading preview
      </span>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={filename}
      loading="lazy"
      className="max-h-64 max-w-full rounded-lg object-contain"
    />
  );
}
