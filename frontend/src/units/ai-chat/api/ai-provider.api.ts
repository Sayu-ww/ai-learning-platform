import { apiClient } from '@shared/api';
import { isAxiosError } from 'axios';
import type { AIConfig, AIMessage } from '../type/ai-chat.type';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getAssistantContent(data: unknown, isOllama: boolean): string {
  if (!isRecord(data)) {
    throw new Error('The AI provider returned an invalid response.');
  }

  if (isOllama) {
    const message = data.message;
    if (isRecord(message) && typeof message.content === 'string') {
      return message.content;
    }
  } else if (Array.isArray(data.choices)) {
    const firstChoice = data.choices[0];
    if (isRecord(firstChoice) && isRecord(firstChoice.message)) {
      const content = firstChoice.message.content;
      if (typeof content === 'string') return content;
    }
  }

  throw new Error('The AI provider did not return a message.');
}

export async function sendAIMessage(
  config: AIConfig,
  messages: AIMessage[],
  systemContext = '',
  files: File[] = [],
) {
  const isOllama =
    config.provider === 'ollama' ||
    (typeof config.provider === 'undefined' &&
      (config.apiHost.includes('localhost') ||
        config.apiHost.includes('127.0.0.1') ||
        config.apiHost.includes('ollama')));
  const configuredBaseURL = config.apiHost.trim().replace(/\/+$/, '');
  const baseURL =
    !isOllama && !configuredBaseURL.endsWith('/v1') ? `${configuredBaseURL}/v1` : configuredBaseURL;
  const parsedAttachments = await parseTextAttachments(files);
  const lastUserMessageIndex = messages.map((message) => message.role).lastIndexOf('user');
  const conversationMessages = messages.map((message, index) => {
    if (index !== lastUserMessageIndex || !parsedAttachments.length) {
      return { role: message.role, content: message.content };
    }
    return {
      role: message.role,
      content: [
        message.content,
        ...parsedAttachments.map(({ name, text }) => `\n\n[Attachment: ${name}]\n${text}`),
      ].join(''),
    };
  });
  const providerMessages = [
    ...(systemContext ? [{ role: 'system', content: systemContext }] : []),
    ...conversationMessages,
  ];
  let response;
  try {
    response = await apiClient.post<unknown>(
      isOllama ? '/api/chat' : '/chat/completions',
      {
        model: config.model.trim(),
        messages: providerMessages,
        ...(isOllama && { stream: false }),
      },
      {
        baseURL,
        _skipAuth: true,
        headers: config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : undefined,
      },
    );
  } catch (error) {
    if (isAxiosError(error) && !error.response) {
      const endpoint = new URL(baseURL).origin;
      const appOrigin = typeof window === 'undefined' ? 'this app origin' : window.location.origin;
      throw new Error(
        `The browser could not read a response from ${endpoint}. Check that OmniRoute is running and that its Gateway API key is correct; valid keys allow browser access to /v1. For local OmniRoute, use http://127.0.0.1:20128/v1. If you intentionally use it without a key, allow ${appOrigin} in Dashboard → Security → CORS Allowed Origins (CORS_ALLOWED_ORIGINS).`,
      );
    }
    throw error;
  }

  return getAssistantContent(response.data, isOllama);
}

async function parseTextAttachments(files: File[]) {
  let remainingTextBudget = 256 * 1024;
  return Promise.all(
    files.map(async (file) => {
      const byteLimit = Math.min(file.size, remainingTextBudget);
      remainingTextBudget -= byteLimit;
      const text = await file.slice(0, byteLimit).text();
      return {
        name: file.name,
        text:
          file.size > byteLimit
            ? `${text}\n[Content truncated due to the AI context limit.]`
            : text,
      };
    }),
  );
}
