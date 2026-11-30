import { useState } from 'react';
import { Code2, Loader2, Paperclip, Send, X } from 'lucide-react';
import { Button, Textarea } from '@shared/ui';

interface Props {
  value: string;
  isLoading: boolean;
  files: File[];
  attachmentError: string;
  code: string;
  isCodeReady: boolean;
  onChange: (value: string) => void;
  onFilesSelected: (files: FileList | null) => void;
  onPasteFiles: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
  onSubmit: (content: string) => void;
}

export function AIChatComposer({
  value,
  isLoading,
  files,
  attachmentError,
  code,
  isCodeReady,
  onChange,
  onFilesSelected,
  onPasteFiles,
  onRemoveFile,
  onSubmit,
}: Props) {
  const codeForAttachment = code.trim().slice(0, 100_000);
  const canAttachCode = Boolean(codeForAttachment);
  const [isCodeAttached, setIsCodeAttached] = useState(false);
  const submit = () => {
    const attachedCode = isCodeAttached
      ? `\n\nShared code:\n\`\`\`javascript\n${codeForAttachment}\n\`\`\``
      : '';
    onSubmit(`${value.trim()}${attachedCode}`.trim());
    setIsCodeAttached(false);
  };

  return (
    <div className="space-y-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 px-3">
          {files.map((file, index) => (
            <span
              key={`${file.name}-${index}`}
              className="bg-muted inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-xs"
            >
              <span className="max-w-40 truncate">{file.name}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onRemoveFile(index)}>
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {attachmentError && (
        <p role="alert" className="text-destructive px-3 text-xs">
          {attachmentError}
        </p>
      )}
      {isCodeAttached && (
        <div className="px-3">
          <span className="bg-primary/10 text-primary inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-xs">
            <Code2 className="size-3 shrink-0" />
            <span className="max-w-72 truncate">Shared code attached</span>
            <button
              type="button"
              aria-label="Detach shared code"
              onClick={() => setIsCodeAttached(false)}
            >
              <X className="size-3" />
            </button>
          </span>
        </div>
      )}
      <div className="flex gap-2">
        <label className="text-muted-foreground hover:bg-muted grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl">
          <Paperclip className="size-4" />
          <input
            type="file"
            multiple
            accept="text/*,.c,.cc,.cpp,.cs,.css,.go,.h,.hpp,.html,.java,.js,.jsx,.md,.php,.py,.rb,.rs,.sh,.sql,.ts,.tsx,.txt,.xml,.yaml,.yml"
            className="sr-only"
            disabled={isLoading}
            onChange={(event) => {
              onFilesSelected(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
        <Button
          type="button"
          variant={isCodeAttached ? 'secondary' : 'outline'}
          size="icon"
          className="size-11 shrink-0"
          aria-label={isCodeAttached ? 'Detach shared code' : 'Attach shared code'}
          title={canAttachCode ? 'Attach shared editor code' : 'Shared editor is empty'}
          aria-pressed={isCodeAttached}
          disabled={!canAttachCode || !isCodeReady || isLoading}
          onClick={() => setIsCodeAttached((attached) => !attached)}
        >
          <Code2 className="size-4" />
        </Button>
        <Textarea
          placeholder="Ask anything..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onPaste={(event) => {
            const clipboardFiles = event.clipboardData.files;
            if (clipboardFiles.length) {
              event.preventDefault();
              onPasteFiles(clipboardFiles);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          disabled={isLoading}
          className="max-h-30 h-11 min-h-11 resize-none"
          rows={1}
        />
        {!isCodeReady && (
          <span className="text-muted-foreground sr-only" role="status">
            Synchronizing shared code editor
          </span>
        )}
        <Button
          onClick={submit}
          disabled={(!value.trim() && !isCodeAttached && !files.length) || !isCodeReady || isLoading}
          className="size-11 shrink-0 p-0"
          aria-label="Send message"
        >
          {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </div>
    </div>
  );
}
