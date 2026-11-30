import { Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import type { RoomVideoResponse } from '@units/video-sync';
import { useAIChat } from '../service/use-ai-chat.hook';
import { AIChatComposer } from './ai-chat-composer.component';
import { AIConfigDialog } from './ai-config-dialog.component';
import { AIMessageList } from './ai-message-list.component';

interface Props {
  roomId?: string;
  roomName?: string;
  video?: RoomVideoResponse | null;
  sharedCode?: string;
  isCodeReady?: boolean;
}

export default function AIChat({
  roomId,
  roomName = '',
  video = null,
  sharedCode = '',
  isCodeReady = true,
}: Props) {
  const chat = useAIChat({
    roomName,
    video: video ? { source: video.source, videoId: video.videoId, url: video.url } : null,
    code: sharedCode,
  });

  return (
    <Card className="flex h-136 min-h-80 flex-col rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 border-b px-4 py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="size-4" />
          AI Assistant
        </CardTitle>
        <AIConfigDialog config={chat.config} onSave={chat.saveConfig} />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div className="mb-0 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <AIMessageList
            messages={chat.messages}
            isLoading={chat.isLoading}
            endRef={chat.messagesEndRef}
            roomId={roomId}
          />
        </div>
        <AIChatComposer
          value={chat.input}
          isLoading={chat.isLoading}
          files={chat.files}
          attachmentError={chat.attachmentError}
          onChange={chat.setInput}
          onFilesSelected={chat.addFiles}
          onPasteFiles={chat.addFiles}
          onRemoveFile={chat.removeFile}
          code={sharedCode}
          isCodeReady={isCodeReady}
          onSubmit={(content) => void chat.sendMessage(content)}
        />
      </CardContent>
    </Card>
  );
}
