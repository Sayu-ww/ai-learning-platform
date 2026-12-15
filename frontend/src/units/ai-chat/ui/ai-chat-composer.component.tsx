import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Code2, Loader2, Paperclip, Send, X } from 'lucide-react';
import { AnimatedIcon, Button, Textarea } from '@shared/ui';
import type { AIRequestOptions } from '../type/ai-chat.type';
import { AIChatContextOptions } from './ai-chat-context-options.component';
import { AIChatQuickPrompts } from './ai-chat-quick-prompts.component';

interface Props {
  value: string;
  isLoading: boolean;
  disabled?: boolean;
  requestError: string;
  files: File[];
  attachmentError: string;
  roomName: string;
  hasVideo: boolean;
  showQuickPrompts: boolean;
  code: string;
  isCodeReady: boolean;
  onChange: (value: string) => void;
  onFilesSelected: (files: FileList | null) => void;
  onPasteFiles: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
  onSubmit: (content: string, options: AIRequestOptions) => Promise<boolean>;
}

export function AIChatComposer({
  value,
  isLoading,
  disabled = false,
  requestError,
  files,
  attachmentError,
  roomName,
  hasVideo,
  showQuickPrompts,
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
  const isDisabled = isLoading || disabled;
  const [isCodeAttached, setIsCodeAttached] = useState(false);
  const [includeRoom, setIncludeRoom] = useState(false);
  const [includeVideo, setIncludeVideo] = useState(false);
  const [saveAttachments, setSaveAttachments] = useState(false);
  const attachmentBytes = files.reduce((total, file) => total + file.size, 0);
  const attachmentsTruncated = attachmentBytes > 256 * 1024;
  const hasContext = includeRoom || includeVideo || isCodeAttached;

  const submit = async (event?: FormEvent | KeyboardEvent) => {
    event?.preventDefault();
    const sent = await onSubmit(value.trim(), {
      includeRoom,
      includeVideo,
      includeCode: isCodeAttached,
      saveAttachments,
    });
    if (sent) {
      setIsCodeAttached(false);
      setIncludeRoom(false);
      setIncludeVideo(false);
      setSaveAttachments(false);
    }
  };

  return (
    <div className="space-y-2">
      <AIChatContextOptions
        roomName={roomName}
        hasVideo={hasVideo}
        codeLength={codeForAttachment.length}
        isCodeReady={isCodeReady}
        includeRoom={includeRoom}
        includeVideo={includeVideo}
        includeCode={isCodeAttached}
        onIncludeRoomChange={setIncludeRoom}
        onIncludeVideoChange={setIncludeVideo}
        onIncludeCodeChange={setIsCodeAttached}
      />
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 px-3">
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
        <p role="alert" className="text-destructive px-3 text-xs">
          {attachmentError}
        </p>
      )}
      {files.length > 0 && (
        <div className="space-y-2 px-3">
          <p className="text-muted-foreground text-xs">
            Only the first 256 KB of text across attachments is sent to AI.
            {attachmentsTruncated && ' Some content will be truncated.'}
          </p>
          <label className="text-muted-foreground flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={saveAttachments}
              onChange={(event) => setSaveAttachments(event.target.checked)}
            />
            Keep full original files available for projects
          </label>
        </div>
      )}
      {requestError && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3">
          <p role="alert" className="text-destructive min-w-0 flex-1 text-xs">
            {requestError}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => void submit()}
          >
            Retry
          </Button>
        </div>
      )}
      {showQuickPrompts && <AIChatQuickPrompts disabled={isDisabled} onSelect={onChange} />}
      <div className="flex gap-2">
        <label
          title="Attach files"
          className="text-muted-foreground hover:bg-muted focus-within:ring-ring grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg focus-within:ring-2"
        >
          <AnimatedIcon icon={Paperclip} motion="turn" />
          <input
            type="file"
            multiple
            accept="text/*,.c,.cc,.cpp,.cs,.css,.go,.h,.hpp,.html,.java,.js,.jsx,.md,.php,.py,.rb,.rs,.sh,.sql,.ts,.tsx,.txt,.xml,.yaml,.yml"
            className="sr-only"
            aria-label="Attach files"
            disabled={isDisabled}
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
          className="size-10 shrink-0"
          aria-label={isCodeAttached ? 'Detach shared code' : 'Attach shared code'}
          title={canAttachCode ? 'Attach shared editor code' : 'Shared editor is empty'}
          aria-pressed={isCodeAttached}
          disabled={!canAttachCode || !isCodeReady || isDisabled}
          onClick={() => setIsCodeAttached((attached) => !attached)}
        >
          <AnimatedIcon icon={Code2} motion="toggle" />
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
          onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              void submit(event);
            }
          }}
          disabled={isDisabled}
          className="max-h-30 h-11 min-h-11 resize-none"
          rows={1}
        />
        {!isCodeReady && (
          <span className="text-muted-foreground sr-only" role="status">
            Synchronizing shared code editor
          </span>
        )}
        <Button
          onClick={() => void submit()}
          disabled={
            (!value.trim() && !hasContext && !files.length) ||
            (isCodeAttached && !isCodeReady) ||
            isDisabled
          }
          className="size-10 shrink-0 p-0"
          aria-label="Send message"
        >
          {isLoading ? (
            <Loader2 className="animated-icon animated-icon--loading size-4" />
          ) : (
            <AnimatedIcon icon={Send} motion="send" />
          )}
        </Button>
      </div>
    </div>
  );
}
