import { DownloadFileButton } from './DownloadFileButton';
import { FileContextMenu } from './FileContextMenu';
import { FilePreview } from './FilePreview';
import type { ProjectFile } from '../type/file.types';

interface Props {
  file: ProjectFile;
  roomId?: string;
  compact?: boolean;
}

export function FileAttachment({ file, roomId, compact = false }: Props) {
  return (
    <FileContextMenu file={file} roomId={roomId}>
      <div className="flex min-w-0 flex-col items-start gap-2">
        <FilePreview fileId={file.id} filename={file.filename} mimeType={file.mimeType} />
        <DownloadFileButton fileId={file.id} filename={file.filename} compact={compact} />
      </div>
    </FileContextMenu>
  );
}
