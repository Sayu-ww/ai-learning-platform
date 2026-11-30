import { Code2, ListVideo, MessageCircle, Mic, Pencil, Users, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@shared/ui';
import { cn } from '@shared/lib';

export type RoomStage = 'video' | 'whiteboard' | 'code' | 'chats';
export type RoomPanel = 'participants' | 'voice' | 'queue';

interface Props {
  stage: RoomStage;
  activePanel: RoomPanel | null;
  onStageChange: (stage: RoomStage) => void;
  onPanelToggle: (panel: RoomPanel) => void;
}

const stages: { id: RoomStage; label: string; Icon: LucideIcon }[] = [
  { id: 'video', label: 'Video', Icon: Video },
  { id: 'whiteboard', label: 'Whiteboard', Icon: Pencil },
  { id: 'code', label: 'Code', Icon: Code2 },
  { id: 'chats', label: 'Chats', Icon: MessageCircle },
];

const panels: { id: RoomPanel; label: string; Icon: LucideIcon }[] = [
  { id: 'participants', label: 'People', Icon: Users },
  { id: 'voice', label: 'Voice', Icon: Mic },
  { id: 'queue', label: 'Video queue', Icon: ListVideo },
];

export function RoomToolsNavigation({ stage, activePanel, onStageChange, onPanelToggle }: Props) {
  return (
    <nav aria-label="Room tools" className="bg-card inline-flex items-center gap-1 rounded-xl border p-1">
      <section aria-label="Main workspace">
        <div className="flex gap-1">
          {stages.map(({ id, label, Icon }) => {
            const isActive = stage === id;
            return (
              <Button
                key={id}
                type="button"
                variant={isActive ? 'secondary' : 'ghost'}
                size="sm"
                aria-pressed={isActive}
                aria-label={label}
                title={label}
                onClick={() => onStageChange(id)}
                className={cn('size-8 p-0', isActive && 'ring-border ring-1')}
              >
                <Icon className="size-4" />
              </Button>
            );
          })}
        </div>
      </section>
      <section className="border-l pl-1" aria-label="Room panels">
        <div className="flex gap-1">
          {panels.map(({ id, label, Icon }) => {
            const isActive = activePanel === id;
            return (
              <Button
                key={id}
                type="button"
                variant={isActive ? 'secondary' : 'ghost'}
                size="sm"
                aria-pressed={isActive}
                aria-label={label}
                title={label}
                onClick={() => onPanelToggle(id)}
                className={cn('size-8 p-0', isActive && 'ring-border ring-1')}
              >
                <Icon className="size-4" />
              </Button>
            );
          })}
        </div>
      </section>
    </nav>
  );
}
