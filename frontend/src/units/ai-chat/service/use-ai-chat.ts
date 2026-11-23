import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sendAIMessage } from '../api/ai-provider.api';
import { filesApi, filesQueryKey } from '@units/files';
import type { StoredFile } from '@units/files';
import type { AIConfig, AIMessage } from '../type/ai-chat.types';

function loadConfig(): AIConfig {
  return {
    apiHost: localStorage.getItem('ai_api_host') || 'http://localhost:11434',
    apiKey: '',
    model: localStorage.getItem('ai_model') || 'llama2',
  };
}

export function useAIChat() {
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
    localStorage.setItem('ai_api_host', nextConfig.apiHost);
    localStorage.setItem('ai_model', nextConfig.model);
  };

  const sendMessage = async () => {
    const content = input.trim();
    if ((!content && !files.length) || isLoading) return;
    const selectedFiles = files;
    const uploadedFiles: StoredFile[] = [];
    setIsLoading(true);

    try {
      for (const file of selectedFiles) {
        uploadedFiles.push(await filesApi.upload(file));
      }
      const userMessage: AIMessage = {
        id: `${Date.now()}`,
        role: 'user',
        content: content || 'Please analyze the attached files.',
        timestamp: new Date(),
        attachments: uploadedFiles,
      };
      const conversation = [...messages, userMessage];
      setMessages(conversation);
      setInput('');
      setFiles([]);
      setAttachmentError('');
      const response = await sendAIMessage(config, conversation, selectedFiles);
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
      if (uploadedFiles.length) {
        void queryClient.invalidateQueries({ queryKey: filesQueryKey });
      }
      setIsLoading(false);
    }
  };

  const addFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length) return;
    const selected = Array.from(selectedFiles);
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
