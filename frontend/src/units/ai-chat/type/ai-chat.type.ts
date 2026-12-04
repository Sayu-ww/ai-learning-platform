import type { StoredFile } from '@units/files';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: StoredFile[];
  attachmentNames?: string[];
}

export interface AIRequestOptions {
  includeRoom: boolean;
  includeVideo: boolean;
  includeCode: boolean;
  saveAttachments: boolean;
}

export interface AIConfig {
  accessMode: 'direct' | 'managed';
  provider: 'ollama' | 'omniroute' | 'openai';
  apiHost: string;
  apiKey: string;
  model: string;
}

export interface RoomAIContext {
  roomName: string;
  video: {
    source: string;
    videoId: string;
    url: string;
  } | null;
  code: string;
}
