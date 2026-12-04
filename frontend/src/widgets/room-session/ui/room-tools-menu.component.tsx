import type { RefObject } from 'react';
import { X } from 'lucide-react';
import { Button } from '@shared/ui';
import { cn } from '@shared/lib';
import { closeRoomToolsAndSelect, type RoomToolGroup } from '../lib/room-tools-navigation.lib';

interface Props {
  groups: RoomToolGroup[];
  menuRef: RefObject<HTMLDivElement>;
  firstItemRef: RefObject<HTMLButtonElement>;
  onClose: (returnFocus?: boolean) => void;
}

export function RoomToolsMenu({ groups, menuRef, firstItemRef, onClose }: Props) {
  return (
    <>
      <button
        type="button"
        className="bg-background/50 fixed inset-0 z-40 md:hidden"
        aria-label="Close room tools"
        onClick={() => onClose()}
      />
      <div
        id="room-tools-menu"
        ref={menuRef}
        className="bg-card fixed inset-y-0 right-0 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 overflow-y-auto border-l p-4 shadow-xl md:absolute md:inset-y-auto md:right-0 md:top-full md:mt-2 md:max-w-none md:rounded-xl md:border md:p-3"
      >
        <div className="flex items-center justify-between md:hidden">
          <h2 className="font-semibold">Room tools</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close room tools"
            onClick={() => onClose(true)}
          >
            <X className="size-4" />
          </Button>
        </div>
        {groups.map((group, groupIndex) => (
          <section key={group.label} aria-label={group.label} className="space-y-1">
            <h3 className="text-muted-foreground px-2 pb-1 text-xs font-semibold uppercase tracking-wide">
              {group.label}
            </h3>
            {group.items.map(({ id, label, Icon, isActive, onSelect }, itemIndex) => (
              <Button
                key={id}
                ref={groupIndex === 0 && itemIndex === 0 ? firstItemRef : undefined}
                type="button"
                variant={isActive ? 'secondary' : 'ghost'}
                aria-pressed={isActive}
                onClick={() => closeRoomToolsAndSelect(onClose, onSelect)}
                className={cn('w-full justify-start gap-3', isActive && 'ring-border ring-1')}
              >
                <Icon className="size-4" />
                <span className="flex-1 text-left">{label}</span>
                {isActive && <span className="text-xs">Active</span>}
              </Button>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
