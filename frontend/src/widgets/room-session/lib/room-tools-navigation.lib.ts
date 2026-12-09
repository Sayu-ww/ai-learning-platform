import { Bot, Code2, ListVideo, MessageCircle, Mic, Pencil, Users, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { DEFAULT_ROOM_TOOL_IDS, type RoomToolId } from '@units/room-tools';

export type RoomStage = 'video' | 'whiteboard' | 'code';
export type RoomPanel = 'participants' | 'voice' | 'queue' | 'room-chat' | 'ai-chat';
type RoomToolActionId = RoomToolId | 'room-chat' | 'ai-chat';

export interface RoomToolItem {
  id: RoomToolActionId;
  label: string;
  Icon: LucideIcon;
  isActive: boolean;
  onSelect: () => void;
}

export interface RoomToolGroup {
  label: string;
  items: RoomToolItem[];
}

const ROOM_STAGES: RoomStage[] = ['video', 'whiteboard', 'code'];

function isRoomPanelEnabled(panel: RoomPanel, enabledTools: RoomToolId[]) {
  return panel === 'room-chat' || panel === 'ai-chat'
    ? enabledTools.includes('chats')
    : enabledTools.includes(panel);
}

export function getVisibleRoomNavigationState(
  stage: RoomStage,
  activePanel: RoomPanel | null,
  openedStages: Set<RoomStage>,
  openedPanels: Set<RoomPanel>,
  enabledTools: RoomToolId[],
) {
  const availableStages = ROOM_STAGES.filter((item) => enabledTools.includes(item));
  return {
    stage: availableStages.includes(stage) ? stage : availableStages[0],
    activePanel: activePanel && isRoomPanelEnabled(activePanel, enabledTools) ? activePanel : null,
    openedStages: new Set([...openedStages].filter((item) => enabledTools.includes(item))),
    openedPanels: new Set(
      [...openedPanels].filter((item) => isRoomPanelEnabled(item, enabledTools)),
    ),
  };
}

export function getRoomToolGroups(
  stage: RoomStage,
  activePanel: RoomPanel | null,
  onStageChange: (stage: RoomStage) => void,
  onPanelToggle: (panel: RoomPanel) => void,
  enabledTools: RoomToolId[] = DEFAULT_ROOM_TOOL_IDS,
): RoomToolGroup[] {
  const enabled = new Set(enabledTools);
  const groups: RoomToolGroup[] = [
    {
      label: 'workspaceGroup',
      items: [
        {
          id: 'video',
          label: 'Video',
          Icon: Video,
          isActive: stage === 'video',
          onSelect: () => onStageChange('video'),
        },
        {
          id: 'whiteboard',
          label: 'Whiteboard',
          Icon: Pencil,
          isActive: stage === 'whiteboard',
          onSelect: () => onStageChange('whiteboard'),
        },
        {
          id: 'code',
          label: 'Code editor',
          Icon: Code2,
          isActive: stage === 'code',
          onSelect: () => onStageChange('code'),
        },
      ],
    },
    {
      label: 'communicationGroup',
      items: [
        {
          id: 'room-chat',
          label: 'Participants chat',
          Icon: MessageCircle,
          isActive: activePanel === 'room-chat',
          onSelect: () => onPanelToggle('room-chat'),
        },
        {
          id: 'ai-chat',
          label: 'AI chat',
          Icon: Bot,
          isActive: activePanel === 'ai-chat',
          onSelect: () => onPanelToggle('ai-chat'),
        },
        {
          id: 'participants',
          label: 'Participants',
          Icon: Users,
          isActive: activePanel === 'participants',
          onSelect: () => onPanelToggle('participants'),
        },
        {
          id: 'voice',
          label: 'Voice chat',
          Icon: Mic,
          isActive: activePanel === 'voice',
          onSelect: () => onPanelToggle('voice'),
        },
      ],
    },
    {
      label: 'materialsGroup',
      items: [
        {
          id: 'queue',
          label: 'Video queue',
          Icon: ListVideo,
          isActive: activePanel === 'queue',
          onSelect: () => onPanelToggle('queue'),
        },
      ],
    },
  ];
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.id === 'room-chat' || item.id === 'ai-chat'
          ? enabled.has('chats')
          : enabled.has(item.id),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
