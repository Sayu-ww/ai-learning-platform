import { Link } from 'react-router';
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@shared/ui';
import { useFilesQuery } from '@units/files';
import type { MaterialType } from '@units/courses';

interface Props {
  materialType: MaterialType;
  content: string;
  fileId: string;
  onContentChange: (content: string) => void;
  onFileIdChange: (fileId: string) => void;
}

export function CourseLessonMaterialField({
  materialType,
  content,
  fileId,
  onContentChange,
  onFileIdChange,
}: Props) {
  const filesQuery = useFilesQuery();

  if (materialType === 'text') {
    return (
      <Textarea
        value={content}
        onChange={(event) => onContentChange(event.target.value)}
        placeholder="Write Markdown content…"
        maxLength={50000}
        required
      />
    );
  }
  if (materialType !== 'file') {
    return (
      <Input
        value={content}
        onChange={(event) => onContentChange(event.target.value)}
        placeholder="https://..."
        type="url"
        required
      />
    );
  }

  return (
    <div className="space-y-2">
      <Select
        value={fileId || 'unselected'}
        onValueChange={(value) => onFileIdChange(value === 'unselected' ? '' : value)}
      >
        <SelectTrigger aria-label="Choose a file">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="unselected">Choose a file</SelectItem>
          {(filesQuery.data ?? []).map((file) => (
            <SelectItem key={file.id} value={file.id}>
              {file.filename}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {filesQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Could not load your files.
        </p>
      )}
      {!filesQuery.isError && filesQuery.data?.length === 0 && (
        <p className="text-muted-foreground text-sm">
          Add a file to a project first.{' '}
          <Link className="text-primary underline" to="/projects">
            Open Projects
          </Link>
        </p>
      )}
    </div>
  );
}
