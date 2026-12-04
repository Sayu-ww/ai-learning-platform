import { useRef, useState } from 'react';
import { Button, Textarea } from '@shared/ui';
import { useUploadTopicImageMutation } from '@units/courses';
import { insertMarkdownAtSelection } from '../lib/insert-markdown-at-selection.util';

interface Props {
  courseId: string;
  topicId: string;
  value: string;
  onChange: (value: string) => void;
  onUploadingChange: (isUploading: boolean) => void;
}

export function CourseMarkdownEditor({
  courseId,
  topicId,
  value,
  onChange,
  onUploadingChange,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState(false);
  const uploadImage = useUploadTopicImageMutation(courseId);

  function uploadAndInsert(file?: File) {
    if (!file) return;
    setImageError(false);
    onUploadingChange(true);
    uploadImage.mutate(
      { topicId, file },
      {
        onSuccess: (image) => {
          const currentContent = textareaRef.current?.value ?? value;
          const start = textareaRef.current?.selectionStart ?? currentContent.length;
          const end = textareaRef.current?.selectionEnd ?? start;
          const safeFilename = file.name
            .split('[')
            .join('')
            .split(']')
            .join('')
            .split('\\')
            .join('');
          const markdown = `![${safeFilename}](learning-file:${image.id})`;
          const insertion = insertMarkdownAtSelection(currentContent, markdown, start, end);
          onChange(insertion.value);
          requestAnimationFrame(() => {
            textareaRef.current?.focus();
            textareaRef.current?.setSelectionRange(insertion.cursor, insertion.cursor);
          });
        },
        onError: () => setImageError(true),
        onSettled: () => onUploadingChange(false),
      },
    );
  }

  return (
    <div className="space-y-3">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Write Markdown content…"
        maxLength={50000}
        required
      />
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={imageInputRef}
          className="sr-only"
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp,image/avif"
          aria-label="Choose Markdown image"
          onChange={(event) => {
            uploadAndInsert(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploadImage.isPending}
          onClick={() => imageInputRef.current?.click()}
        >
          {uploadImage.isPending ? 'Uploading image…' : 'Upload and insert image'}
        </Button>
        <span className="text-muted-foreground text-xs">
          PNG, JPEG, GIF, WebP, or AVIF; up to 10 MB.
        </span>
        {imageError && (
          <p role="alert" className="text-destructive w-full text-sm">
            Could not upload this image to the topic.
          </p>
        )}
      </div>
    </div>
  );
}
