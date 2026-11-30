import { DownloadFileButton } from './download-file-button.component';
import { FileContextMenu } from './file-context-menu.component';
import { FilePreview } from './file-preview.component';
import type { ProjectFile } from '../type/file.type';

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
