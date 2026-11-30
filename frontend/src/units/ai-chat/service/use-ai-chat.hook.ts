import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sendAIMessage } from '../api/ai-provider.api';
import { filesApi, filesQueryKey } from '@units/files';
import type { StoredFile } from '@units/files';
import type { AIConfig, AIMessage, RoomAIContext } from '../type/ai-chat.type';
import { formatRoomAIContext } from '../lib/format-room-ai-context.util';

function loadConfig(): AIConfig {
  const provider = (localStorage.getItem('ai_provider') as AIConfig['provider']) || 'ollama';
  const defaultHost =
    provider === 'omniroute'
      ? 'http://127.0.0.1:20128/v1'
      : provider === 'openai'
        ? 'https://api.openai.com/v1'
        : 'http://localhost:11434';
  const defaultModel =
    provider === 'omniroute'
      ? 'auto'
      : provider === 'openai'
        ? 'gpt-4o-mini'
        : 'llama2';

  const storedHost = localStorage.getItem('ai_api_host');
  const storedModel = localStorage.getItem('ai_model');
  const hasPreviousOmniRouteDefaults =
    provider === 'omniroute' && storedHost === 'http://127.0.0.1:8787';
  if (hasPreviousOmniRouteDefaults) {
    localStorage.setItem('ai_api_host', defaultHost);
    if (storedModel === 'openai:gpt-4.1-mini') localStorage.setItem('ai_model', defaultModel);
  }

  return {
    provider,
    apiHost: hasPreviousOmniRouteDefaults ? defaultHost : storedHost || defaultHost,
    apiKey: '',
    model:
      (hasPreviousOmniRouteDefaults && storedModel === 'openai:gpt-4.1-mini'
        ? defaultModel
        : storedModel) || defaultModel,
  };
}

export function useAIChat(roomContext?: RoomAIContext) {
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState<AIConfig>(loadConfig);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.removeItem('ai_api_key');
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveConfig = (nextConfig: AIConfig) => {
    setConfig(nextConfig);
    localStorage.setItem('ai_provider', nextConfig.provider);
    localStorage.setItem('ai_api_host', nextConfig.apiHost);
    localStorage.setItem('ai_model', nextConfig.model);
  };

  const sendMessage = async (submittedContent = input) => {
    const content = submittedContent.trim();
    if ((!content && !files.length) || isLoading) return;
    const selectedFiles = files;
    const uploadedFiles: StoredFile[] = [];
    setIsLoading(true);

    try {
      for (const file of selectedFiles) uploadedFiles.push(await filesApi.upload(file));
      const userMessage: AIMessage = {
        id: `${Date.now()}`,
        role: 'user',
        content: content || 'Please analyze the attached text files.',
        timestamp: new Date(),
        attachments: uploadedFiles,
      };
      const conversation = [...messages, userMessage];
      setMessages(conversation);
      setInput('');
      setFiles([]);
      setAttachmentError('');
      const response = await sendAIMessage(
        config,
        conversation,
        roomContext ? formatRoomAIContext(roomContext) : '',
        selectedFiles,
      );
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content: response,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error('AI provider request failed:', error);
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-error`,
          role: 'assistant',
          content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}. Please check your API configuration.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      if (uploadedFiles.length) void queryClient.invalidateQueries({ queryKey: filesQueryKey });
      setIsLoading(false);
    }
  };

  const addFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length) return;
    const selected = Array.from(selectedFiles);
    if (selected.some((file) => file.type.startsWith('image/'))) {
      setAttachmentError('Images cannot be attached to AI chat. Attach code from the shared editor instead.');
      return;
    }
    if (selected.some((file) => !isSupportedTextFile(file))) {
      setAttachmentError('Only text, code, and document files can be attached to AI chat.');
      return;
    }
    if (files.length + selected.length > 10) {
      setAttachmentError('Attach up to 10 files per message.');
      return;
    }
    if (selected.some((file) => file.size > 100 * 1024 * 1024)) {
      setAttachmentError('Each file must be 100 MB or smaller.');
      return;
    }
    setAttachmentError('');
    setFiles((current) => [...current, ...selected]);
  };

  const removeFile = (index: number) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  return {
    messages,
    input,
    setInput,
    files,
    addFiles,
    removeFile,
    attachmentError,
    isLoading,
    config,
    messagesEndRef,
    saveConfig,
    sendMessage,
  };
}

function isSupportedTextFile(file: File) {
  return (
    file.type.startsWith('text/') ||
    ['application/json', 'application/xml', 'application/yaml'].includes(file.type) ||
    /\.(c|cc|cpp|cs|css|go|h|hpp|html|java|js|jsx|md|php|py|rb|rs|sh|sql|ts|tsx|txt|xml|yaml|yml)$/i.test(
      file.name,
    )
  );
}
