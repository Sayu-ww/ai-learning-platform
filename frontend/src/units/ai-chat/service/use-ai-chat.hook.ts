import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sendAIMessage } from '../api/ai-provider.api';
import { managedAIApi } from '../api/managed-ai.api';
import { filesApi, filesQueryKey } from '@units/files';
import type { StoredFile } from '@units/files';
import type {
  AIConfig,
  AIMessage,
  AIRequestOptions,
  RoomAIContext,
} from '../type/ai-chat.type';
import { formatRoomAIContext } from '../lib/format-room-ai-context.util';

function loadConfig(): AIConfig {
  const storage = typeof localStorage === 'undefined' ? undefined : localStorage;
  const storedProvider = storage?.getItem('ai_provider');
  const provider = isAIProvider(storedProvider) ? storedProvider : 'ollama';
  const accessMode = storage?.getItem('ai_access_mode') === 'managed' ? 'managed' : 'direct';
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

  const storedHost = storage?.getItem('ai_api_host');
  const storedModel = storage?.getItem('ai_model');
  const hasPreviousOmniRouteDefaults =
    provider === 'omniroute' && storedHost === 'http://127.0.0.1:8787';
  if (hasPreviousOmniRouteDefaults) {
    storage?.setItem('ai_api_host', defaultHost);
    if (storedModel === 'openai:gpt-4.1-mini') storage?.setItem('ai_model', defaultModel);
  }

  return {
    accessMode,
    provider,
    apiHost: hasPreviousOmniRouteDefaults ? defaultHost : storedHost || defaultHost,
    apiKey: '',
    model:
      (hasPreviousOmniRouteDefaults && storedModel === 'openai:gpt-4.1-mini'
        ? defaultModel
        : storedModel) || defaultModel,
  };
}

export function useAIChat(
  roomContext?: RoomAIContext,
  managed?: { roomId?: string; model: string },
) {
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [requestError, setRequestError] = useState('');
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
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('ai_access_mode', nextConfig.accessMode);
      localStorage.setItem('ai_provider', nextConfig.provider);
      localStorage.setItem('ai_api_host', nextConfig.apiHost);
      localStorage.setItem('ai_model', nextConfig.model);
    }
  };

  const sendMessage = async (
    submittedContent = input,
    options: AIRequestOptions = {
      includeRoom: false,
      includeVideo: false,
      includeCode: false,
      saveAttachments: false,
    },
  ) => {
    const content = submittedContent.trim();
    const hasContext = options.includeRoom || options.includeVideo || options.includeCode;
    if ((!content && !files.length && !hasContext) || isLoading) return false;
    const selectedFiles = files;
    const uploadedFiles: StoredFile[] = [];
    setIsLoading(true);
    setRequestError('');

    try {
      if (options.saveAttachments) {
        for (const file of selectedFiles) uploadedFiles.push(await filesApi.upload(file));
      }
      const userMessage: AIMessage = {
        id: `${Date.now()}`,
        role: 'user',
        content:
          content ||
          (selectedFiles.length
            ? 'Please analyze the attached text files.'
            : 'Please help me understand the selected room context.'),
        timestamp: new Date(),
        attachments: uploadedFiles,
        attachmentNames: selectedFiles.map((file) => file.name),
      };
      const conversation = [...messages, userMessage];
      const context = roomContext ? formatRoomAIContext(roomContext, options) : '';
      const response = managed
        ? await managedAIApi.sendMessage(
            managed.roomId,
            managed.model,
            conversation,
            context,
            selectedFiles,
          )
        : await sendAIMessage(config, conversation, context, selectedFiles);
      setMessages([
        ...conversation,
        {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content: response,
          timestamp: new Date(),
        },
      ]);
      setInput('');
      setFiles([]);
      setAttachmentError('');
      return true;
    } catch (error) {
      const details = error instanceof Error ? ` ${error.message}` : '';
      setRequestError(`The AI service could not answer. Your question and attachments are still here.${details}`);
      return false;
    } finally {
      if (uploadedFiles.length) {
        await queryClient.invalidateQueries({ queryKey: filesQueryKey });
      }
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
    requestError,
    isLoading,
    config,
    messagesEndRef,
    saveConfig,
    sendMessage,
  };
}

function isAIProvider(value: string | null | undefined): value is AIConfig['provider'] {
  return value === 'ollama' || value === 'omniroute' || value === 'openai';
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
