import { MessageCircle, Paperclip, Send, X } from 'lucide-react';
import { AnimatedIcon, Button, Card, CardContent, CardHeader, CardTitle, Input } from '@shared/ui';
import { cn } from '@shared/lib';
import { useRoomChat } from '../service/use-room-chat.hook';
import { RoomMessageList } from './room-message-list.component';

interface Props {
  roomId: string;
  className?: string;
}

export default function RoomChat({ roomId, className }: Props) {
  const chat = useRoomChat(roomId);

  return (
    <Card className={cn('flex min-h-0 flex-col rounded-2xl', className)}>
      <CardHeader className="flex-row items-center gap-2 space-y-0 border-b px-4 py-3">
        <MessageCircle className="text-muted-foreground size-4" />
        <CardTitle className="text-base">Room chat</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        <div
          role="log"
          aria-live="polite"
          aria-label="Room messages"
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3"
        >
          <RoomMessageList
            messages={chat.messages}
            userId={chat.userId}
            isLoading={chat.isLoading}
            hasError={chat.hasError}
            messagesEndRef={chat.messagesEndRef}
            onRetry={() => void chat.retry()}
          />
        </div>
        <form onSubmit={chat.handleSubmit} className="flex items-center gap-2 border-t p-3">
          <label
            title="Attach files"
            className="text-muted-foreground hover:bg-muted focus-within:ring-ring grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg focus-within:ring-2"
          >
            <AnimatedIcon icon={Paperclip} motion="turn" />
            <input
              type="file"
              multiple
              className="sr-only"
              aria-label="Attach files"
              disabled={chat.isSending}
              onChange={(event) => {
                chat.addFiles(event.target.files);
                event.target.value = '';
              }}
            />
          </label>
          <Input
            value={chat.content}
            onChange={(event) => chat.setContent(event.target.value)}
            placeholder="Write a message..."
            aria-label="Write a message"
            maxLength={2000}
            autoComplete="off"
            disabled={chat.isSending}
            className="h-10"
            onPaste={(event) => {
              const clipboardFiles = event.clipboardData.files;
              if (clipboardFiles.length) {
                event.preventDefault();
                chat.addFiles(clipboardFiles);
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="size-10 shrink-0 p-0"
            aria-label="Send message"
            disabled={(!chat.content.trim() && !chat.files.length) || chat.isSending}
          >
            <AnimatedIcon icon={Send} motion="send" />
          </Button>
        </form>
        {chat.files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-3 pb-2">
            {chat.files.map((file, index) => (
              <span
                key={`${file.name}-${index}`}
                className="bg-muted inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-xs"
              >
                <span className="max-w-40 truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => chat.removeFile(index)}
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        {chat.attachmentError && (
          <p role="alert" className="text-destructive px-4 pb-2 text-xs">
            {chat.attachmentError}
          </p>
        )}
        {chat.sendError && (
          <p role="alert" className="text-destructive px-4 pb-3 text-xs">
            Could not send message. Please try again.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
