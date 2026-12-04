import type { RoomAIContext } from '../type/ai-chat.type';

const MAX_CODE_CONTEXT_LENGTH = 100_000;

export interface RoomAIContextOptions {
  includeRoom?: boolean;
  includeVideo?: boolean;
  includeCode?: boolean;
}

export function formatRoomAIContext(context: RoomAIContext, options: RoomAIContextOptions = {}) {
  const sections = ['You are helping a participant with their explicitly selected study context.'];
  if (options.includeRoom && context.roomName.trim()) {
    sections.push(`Room: ${context.roomName.trim()}`);
  }
  if (options.includeVideo && context.video) {
    sections.push(
      `Video link and metadata only; the video content is not included:\nSource: ${context.video.source}\nID: ${context.video.videoId}\nURL: ${context.video.url}`,
    );
  }
  if (options.includeCode && context.code.trim()) {
    const code = context.code.trim().slice(0, MAX_CODE_CONTEXT_LENGTH);
    sections.push(`Shared code editor (JavaScript):\n\`\`\`javascript\n${code}\n\`\`\``);
  }
  return sections.length > 1 ? sections.join('\n\n') : '';
}