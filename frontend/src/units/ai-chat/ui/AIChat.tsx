import { Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { useAIChat } from '../service/use-ai-chat';
import { AIChatComposer } from './AIChatComposer';
import { AIConfigDialog } from './AIConfigDialog';
import { AIMessageList } from './AIMessageList';

interface Props {
  roomId?: string;
}

export default function AIChat({ roomId }: Props) {
  const chat = useAIChat();

  return (
    <Card className="h-150 flex flex-col rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="size-4" />
          AI Assistant
        </CardTitle>
        <AIConfigDialog config={chat.config} onSave={chat.saveConfig} />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col overflow-hidden p-3">
        <div className="bg-muted/30 mb-3 flex-1 space-y-3 overflow-y-auto rounded-lg p-3">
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
          onRemoveFile={chat.removeFile}
          onSubmit={() => void chat.sendMessage()}
        />
      </CardContent>
    </Card>
  );
}
