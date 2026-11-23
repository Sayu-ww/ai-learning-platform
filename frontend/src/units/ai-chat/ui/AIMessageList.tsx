import { Bot, Loader2, User } from 'lucide-react';
import type { RefObject } from 'react';
import type { AIMessage } from '../type/ai-chat.types';
import { FileAttachment } from '@units/files';
import { MessageContextMenu } from '@units/projects';

interface Props {
  messages: AIMessage[];
  isLoading: boolean;
  endRef: RefObject<HTMLDivElement>;
  roomId?: string;
}

export function AIMessageList({ messages, isLoading, endRef, roomId }: Props) {
  if (!messages.length && !isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <Bot className="text-muted-foreground mb-3 size-12" />
        <h3 className="text-sm font-medium">Start a conversation</h3>
        <p className="text-muted-foreground mt-1 text-xs">
          Ask questions about the video, course material, or anything else
        </p>
      </div>
    );
  }

  return (
    <>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {message.role === 'assistant' && <MessageAvatar role="assistant" />}
          {message.role === 'assistant' ? (
            <MessageContextMenu item={{ type: 'ai_response', content: message.content, roomId }}>
              <MessageBubble message={message} roomId={roomId} />
            </MessageContextMenu>
          ) : (
            <MessageBubble message={message} roomId={roomId} />
          )}
          {message.role === 'user' && <MessageAvatar role="user" />}
        </div>
      ))}
      {isLoading && (
        <div className="flex gap-3">
          <MessageAvatar role="assistant" />
          <div className="bg-background flex items-center gap-2 rounded-lg px-3 py-2">
            <Loader2 className="size-4 animate-spin" />
            <span className="text-muted-foreground text-sm">Thinking...</span>
          </div>
        </div>
      )}
      <div ref={endRef} />
    </>
  );
}

function MessageBubble({ message, roomId }: { message: AIMessage; roomId?: string }) {
  return (
    <div
      className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
        message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background'
      }`}
    >
      <p className="whitespace-pre-wrap break-words">{message.content}</p>
      {message.attachments?.map((file) => (
        <FileAttachment key={file.id} file={file} roomId={roomId} compact />
      ))}
      <p className="mt-1 text-xs opacity-70">
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  );
}

function MessageAvatar({ role }: { role: AIMessage['role'] }) {
  const Icon = role === 'assistant' ? Bot : User;
  return (
    <div className="bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-full">
      <Icon className="size-4" />
    </div>
  );
}
