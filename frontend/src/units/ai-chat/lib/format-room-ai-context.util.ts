import type { RoomAIContext } from '../type/ai-chat.type';

const MAX_CODE_CONTEXT_LENGTH = 100_000;

export function formatRoomAIContext(context: RoomAIContext) {
  const videoContext = context.video
    ? `Source: ${context.video.source}\nID: ${context.video.videoId}\nURL: ${context.video.url}`
    : 'No video is currently selected.';
  const code = context.code.trim().slice(0, MAX_CODE_CONTEXT_LENGTH);

  return [
    'You are helping participants in a collaborative study room.',
    `Room: ${context.roomName}`,
    `Current video:\n${videoContext}`,
    `Shared code editor (JavaScript):\n${code ? `\`\`\`javascript\n${code}\n\`\`\`` : 'The editor is currently empty.'}`,
    'Use this room context when answering the conversation.',
  ].join('\n\n');
}