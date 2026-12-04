import { BookOpen, Code2, Link2 } from 'lucide-react';
import { Button } from '@shared/ui';

interface Props {
  roomName: string;
  hasVideo: boolean;
  codeLength: number;
  isCodeReady: boolean;
  includeRoom: boolean;
  includeVideo: boolean;
  includeCode: boolean;
  onIncludeRoomChange: (include: boolean) => void;
  onIncludeVideoChange: (include: boolean) => void;
  onIncludeCodeChange: (include: boolean) => void;
}

export function AIChatContextOptions({
  roomName,
  hasVideo,
  codeLength,
  isCodeReady,
  includeRoom,
  includeVideo,
  includeCode,
  onIncludeRoomChange,
  onIncludeVideoChange,
  onIncludeCodeChange,
}: Props) {
  return (
    <div className="space-y-2 px-3">
      <div className="flex flex-wrap gap-2">
        {roomName.trim() && (
          <Button
            type="button"
            size="sm"
            variant={includeRoom ? 'secondary' : 'outline'}
            aria-pressed={includeRoom}
            onClick={() => onIncludeRoomChange(!includeRoom)}
          >
            <BookOpen className="mr-1.5 size-3.5" />
            Room name
          </Button>
        )}
        {hasVideo && (
          <Button
            type="button"
            size="sm"
            variant={includeVideo ? 'secondary' : 'outline'}
            aria-pressed={includeVideo}
            onClick={() => onIncludeVideoChange(!includeVideo)}
          >
            <Link2 className="mr-1.5 size-3.5" />
            Video link
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant={includeCode ? 'secondary' : 'outline'}
          aria-pressed={includeCode}
          disabled={!codeLength || !isCodeReady}
          onClick={() => onIncludeCodeChange(!includeCode)}
        >
          <Code2 className="mr-1.5 size-3.5" />
          Shared code{codeLength ? ` (${Math.min(codeLength, 100_000).toLocaleString()} chars max)` : ''}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs leading-5">
        Your question and enabled context are sent to the configured AI provider.
        {hasVideo && ' Video is shared as a link and metadata only, not analyzed as video content.'}
      </p>
    </div>
  );
}
