export const ROOM_TOOL_OPTIONS = [
  { id: 'video', label: 'Video' },
  { id: 'whiteboard', label: 'Whiteboard' },
  { id: 'code', label: 'Code editor' },
  { id: 'chats', label: 'Chat and AI' },
  { id: 'participants', label: 'Participants' },
  { id: 'voice', label: 'Voice chat' },
  { id: 'queue', label: 'Video queue' },
] as const;

export type RoomToolId = (typeof ROOM_TOOL_OPTIONS)[number]['id'];

export const DEFAULT_ROOM_TOOL_IDS: RoomToolId[] = ROOM_TOOL_OPTIONS.map(({ id }) => id);
