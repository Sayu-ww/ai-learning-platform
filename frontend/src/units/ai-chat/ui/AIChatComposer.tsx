import { Loader2, Paperclip, Send, X } from 'lucide-react';
import { Button, Textarea } from '@shared/ui';

interface Props {
  value: string;
  isLoading: boolean;
  files: File[];
  attachmentError: string;
  onChange: (value: string) => void;
  onFilesSelected: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
  onSubmit: () => void;
}

export function AIChatComposer({
  value,
  isLoading,
  files,
  attachmentError,
  onChange,
  onFilesSelected,
  onRemoveFile,
  onSubmit,
}: Props) {
  return (
    <div className="space-y-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <span
              key={`${file.name}-${index}`}
              className="bg-muted inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-xs"
            >
              <span className="max-w-40 truncate">{file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onRemoveFile(index)}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {attachmentError && (
        <p role="alert" className="text-destructive text-xs">
          {attachmentError}
        </p>
      )}
      <div className="flex gap-2">
        <label className="text-muted-foreground hover:bg-muted grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl">
          <Paperclip className="size-4" />
          <input
            type="file"
            multiple
            className="sr-only"
            disabled={isLoading}
            onChange={(event) => {
              onFilesSelected(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
        <Textarea
          placeholder="Ask anything..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              onSubmit();
            }
          }}
          disabled={isLoading}
          className="max-h-30 h-11 min-h-11 resize-none"
          rows={1}
        />
        <Button
          onClick={onSubmit}
          disabled={(!value.trim() && !files.length) || isLoading}
          className="size-11 shrink-0 p-0"
          aria-label="Send message"
        >
          {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </div>
    </div>
  );
}
