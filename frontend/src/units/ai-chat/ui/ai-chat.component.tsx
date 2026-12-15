import { useState } from 'react';
import { Card, CardContent } from '@shared/ui';
import { cn } from '@shared/lib';
import type { RoomVideoResponse } from '@units/video-sync';
import { useManagedAIRoomAccessQuery, useManagedAIModelsQuery } from '../service/managed-ai.query';
import { useAIChat } from '../service/use-ai-chat.hook';
import type { AIConfig } from '../type/ai-chat.type';
import { AIChatComposer } from './ai-chat-composer.component';
import { AIChatHeader } from './ai-chat-header.component';
import { AIMessageList } from './ai-message-list.component';

interface Props {
  roomId?: string;
  roomName?: string;
  video?: RoomVideoResponse | null;
  sharedCode?: string;
  isCodeReady?: boolean;
  managed?: boolean;
  className?: string;
}

export default function AIChat({
  roomId,
  roomName = '',
  video = null,
  sharedCode = '',
  isCodeReady = true,
  managed = false,
  className,
}: Props) {
  const [selectedModel, setSelectedModel] = useState('');
  const [accessMode, setAccessMode] = useState<AIConfig['accessMode']>(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem('ai_access_mode') === 'managed'
      ? 'managed'
      : 'direct',
  );
  const useManagedAI = managed || accessMode === 'managed';
  const roomAccessQuery = useManagedAIRoomAccessQuery(managed ? (roomId ?? '') : '');
  const modelsQuery = useManagedAIModelsQuery(roomId, useManagedAI);
  const model =
    modelsQuery.data?.find(({ id }) => id === selectedModel)?.id ?? modelsQuery.data?.[0]?.id ?? '';
  const chat = useAIChat(
    {
      roomName,
      video: video ? { source: video.source, videoId: video.videoId, url: video.url } : null,
      code: sharedCode,
    },
    useManagedAI && model ? { ...(roomId ? { roomId } : {}), model } : undefined,
  );
  const canUseManagedAI =
    !useManagedAI ||
    Boolean(
      model &&
      modelsQuery.isSuccess &&
      (!managed ||
        (roomAccessQuery.isSuccess &&
          roomAccessQuery.data.enabled &&
          roomAccessQuery.data.organizationEnabled &&
          roomAccessQuery.data.userEnabled)),
    );

  return (
    <Card className={cn('flex min-h-0 flex-col rounded-2xl', className)}>
      <AIChatHeader
        organizationManaged={managed}
        accessMode={accessMode}
        config={chat.config}
        models={modelsQuery.data ?? []}
        model={model}
        onAccessModeChange={(nextMode) => {
          setAccessMode(nextMode);
          chat.saveConfig({ ...chat.config, accessMode: nextMode });
        }}
        onModelChange={setSelectedModel}
        onSaveConfig={chat.saveConfig}
      />
      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div className="mb-0 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          {useManagedAI && !canUseManagedAI && (
            <p className="text-muted-foreground rounded-lg border p-3 text-sm" role="status">
              {roomAccessQuery.isError || modelsQuery.isError
                ? 'Managed AI settings could not be loaded.'
                : modelsQuery.isLoading || (managed && roomAccessQuery.isLoading)
                  ? 'Loading available AI models...'
                  : managed && !roomAccessQuery.data?.organizationEnabled
                    ? 'The organization has not enabled its AI service.'
                    : managed && !roomAccessQuery.data?.enabled
                      ? 'The teacher has disabled AI in this room.'
                      : managed && !roomAccessQuery.data?.userEnabled
                        ? 'AI access has been disabled for your account in this room.'
                        : 'No AI models are currently available.'}
            </p>
          )}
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
          disabled={!canUseManagedAI}
          requestError={chat.requestError}
          files={chat.files}
          attachmentError={chat.attachmentError}
          roomName={roomName}
          hasVideo={Boolean(video)}
          showQuickPrompts={chat.messages.length === 0}
          onChange={chat.setInput}
          onFilesSelected={chat.addFiles}
          onPasteFiles={chat.addFiles}
          onRemoveFile={chat.removeFile}
          code={sharedCode}
          isCodeReady={isCodeReady}
          onSubmit={(content, options) => chat.sendMessage(content, options)}
        />
      </CardContent>
    </Card>
  );
}
