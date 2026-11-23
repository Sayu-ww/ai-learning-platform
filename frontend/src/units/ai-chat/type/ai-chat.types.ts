import type { StoredFile } from '@units/files';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: StoredFile[];
}

export interface AIConfig {
  apiHost: string;
  apiKey: string;
  model: string;
}
