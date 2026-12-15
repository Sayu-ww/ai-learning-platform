import type { RefObject } from 'react';
import { Button } from '@shared/ui';
import { cn } from '@shared/lib';
import { FileAttachment } from '@units/files';
import type { RoomMessage } from '../type/chat.type';

interface Props {
  messages: RoomMessage[];
  userId: string | undefined;
  isLoading: boolean;
  hasError: boolean;
  messagesEndRef: RefObject<HTMLDivElement>;
  onRetry: () => void;
}

export function RoomMessageList({
  messages,
  userId,
  isLoading,
  hasError,
  messagesEndRef,
  onRetry,
}: Props) {
  if (isLoading) {
    return <p className="text-muted-foreground m-auto text-sm">Loading messages...</p>;
  }

  if (hasError) {
    return (
      <div className="m-auto flex flex-col items-center gap-2 text-center">
        <p role="alert" className="text-destructive text-sm">
          Could not load chat messages.
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      {messages.length ? (
        messages.map((message, index) => {
          const isOwnMessage = message.senderId === userId;
          const showSender =
            !isOwnMessage && (index === 0 || messages[index - 1]?.senderId !== message.senderId);
          const senderName = message.sender.profile?.displayName || message.sender.email;
          return (
            <div
              key={message.id}
              className={cn('flex flex-col', isOwnMessage ? 'items-end' : 'items-start')}
            >
              <div
                className={cn(
                  'w-fit max-w-[88%] rounded-xl px-3 py-2',
                  isOwnMessage
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-muted text-foreground rounded-bl-md',
                )}
              >
                {showSender && <p className="mb-1 truncate text-xs font-semibold">{senderName}</p>}
                {message.content && (
                  <p className="wrap-break-word whitespace-pre-wrap text-sm">{message.content}</p>
                )}
                {message.attachments?.map(({ id, file }) =>
                  file ? (
                    <FileAttachment key={id} file={file} roomId={message.roomId} compact />
                  ) : null,
                )}
                <time className="text-muted-foreground mt-1 block text-right text-xs">
                  {new Intl.DateTimeFormat(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  }).format(new Date(message.createdAt))}
                </time>
              </div>
            </div>
          );
        })
      ) : (
        <p className="text-muted-foreground m-auto text-center text-sm">
          No messages yet. Start the conversation.
        </p>
      )}
      <div ref={messagesEndRef} />
    </>
  );
}
