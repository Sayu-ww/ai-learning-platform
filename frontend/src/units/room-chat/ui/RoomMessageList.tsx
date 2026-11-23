import type { RefObject } from 'react';
import { Button } from '@shared/ui';
import { cn } from '@shared/lib';
import { FileAttachment } from '@units/files';
import { MessageContextMenu } from '@units/projects';
import type { RoomMessage } from '../type/chat.types';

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
        messages.map((message) => {
          const isOwnMessage = message.senderId === userId;
          const senderName = message.sender.profile?.displayName || message.sender.email;
          return (
            <div
              key={message.id}
              className={cn('flex flex-col gap-1', isOwnMessage ? 'items-end' : 'items-start')}
            >
              <MessageContextMenu
                item={{ type: 'room_message', messageId: message.id, roomId: message.roomId }}
              >
                <div
                  className={cn(
                    'max-w-full rounded-2xl px-3 py-2',
                    isOwnMessage
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-foreground rounded-bl-md',
                  )}
                >
                  {!isOwnMessage && (
                    <p className="mb-1 truncate text-xs font-semibold">{senderName}</p>
                  )}
                  {message.content && (
                    <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
                  )}
                  {message.attachments?.map(({ id, file }) =>
                    file ? (
                      <FileAttachment key={id} file={file} roomId={message.roomId} compact />
                    ) : null,
                  )}
                </div>
              </MessageContextMenu>
              <time className="text-muted-foreground px-1 text-xs">
                {new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
                  new Date(message.createdAt),
                )}
              </time>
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
