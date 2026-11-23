import axios from 'axios';
import type { AIConfig, AIMessage } from '../type/ai-chat.types';

const providerClient = axios.create();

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

export async function sendAIMessage(config: AIConfig, messages: AIMessage[], files: File[] = []) {
  const isOllama =
    config.apiHost.includes('localhost') ||
    config.apiHost.includes('127.0.0.1') ||
    config.apiHost.includes('ollama');
  const baseURL = config.apiHost.replace(/\/+$/, '');
  const parsedFiles = await parseAIFileAttachments(files);
  const lastUserMessageIndex = messages.map((message) => message.role).lastIndexOf('user');
  const providerMessages = messages.map((message, index) => {
    if (index !== lastUserMessageIndex || !parsedFiles.length) {
      return { role: message.role, content: message.content };
    }

    const textContent = [
      message.content,
      ...parsedFiles
        .filter((file) => file.text)
        .map((file) => `\n\n[Attachment: ${file.name}]\n${file.text}`),
      ...parsedFiles
        .filter((file) => file.notice)
        .map((file) => `\n\n[Attachment not analyzed: ${file.name}. ${file.notice}]`),
    ]
      .filter(Boolean)
      .join('');
    const images = parsedFiles.filter((file) => file.base64);

    if (isOllama) {
      return {
        role: message.role,
        content: textContent || 'Please analyze the attached image.',
        ...(images.length && { images: images.map((image) => image.base64) }),
      };
    }

    return {
      role: message.role,
      content: images.length
        ? [
            { type: 'text', text: textContent || 'Please analyze the attached image.' },
            ...images.map((image) => ({
              type: 'image_url',
              image_url: { url: image.dataUrl },
            })),
          ]
        : textContent,
    };
  });
  const response = await providerClient.post<unknown>(
    isOllama ? '/api/chat' : '/v1/chat/completions',
    {
      model: config.model,
      messages: providerMessages,
      ...(isOllama && { stream: false }),
    },
    {
      baseURL,
      headers: config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : undefined,
    },
  );

  return getAssistantContent(response.data, isOllama);
}

interface ParsedAttachment {
  name: string;
  text?: string;
  dataUrl?: string;
  base64?: string;
  notice?: string;
}

async function parseAIFileAttachments(files: File[]): Promise<ParsedAttachment[]> {
  let remainingTextBudget = 256 * 1024;
  let includedImages = 0;
  return Promise.all(
    files.map(async (file) => {
      if (file.type.startsWith('image/')) {
        if (file.size > 5 * 1024 * 1024 || includedImages >= 3) {
          return {
            name: file.name,
            notice: 'Only three images up to 5 MB each are sent to the AI provider.',
          };
        }
        includedImages += 1;
        const dataUrl = await readAsDataUrl(file);
        return { name: file.name, dataUrl, base64: dataUrl.split(',')[1] };
      }

      if (isTextAttachment(file)) {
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
      }

      return { name: file.name, notice: 'Only images and text files are analyzed.' };
    }),
  );
}

function isTextAttachment(file: File) {
  return (
    file.type.startsWith('text/') ||
    ['application/json', 'application/xml', 'application/yaml'].includes(file.type) ||
    /\.(md|txt|csv|json|xml|yaml|yml)$/i.test(file.name)
  );
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the selected image.'));
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}
