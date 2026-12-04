import { useCallback, useEffect, useRef, useState } from 'react';
import { Wrench } from 'lucide-react';
import { Button } from '@shared/ui';
import type { RoomToolId } from '@units/room-tools';
import {
  getRoomToolGroups,
  type RoomPanel,
  type RoomStage,
} from '../lib/room-tools-navigation.lib';
import { RoomToolsMenu } from './room-tools-menu.component';

export type { RoomPanel, RoomStage } from '../lib/room-tools-navigation.lib';

interface Props {
  stage: RoomStage;
  activePanel: RoomPanel | null;
  enabledTools: RoomToolId[];
  onStageChange: (stage: RoomStage) => void;
  onPanelToggle: (panel: RoomPanel) => void;
}

export function RoomToolsNavigation({
  stage,
  activePanel,
  enabledTools,
  onStageChange,
  onPanelToggle,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback((returnFocus = false) => {
    setIsOpen(false);
    if (returnFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const frame = requestAnimationFrame(() => firstItemRef.current?.focus());
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!menuRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) {
        closeMenu();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu(true);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMenu, isOpen]);

  const groups = getRoomToolGroups(stage, activePanel, onStageChange, onPanelToggle, enabledTools);

  return (
    <nav aria-label="Room tools" className="relative">
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        aria-expanded={isOpen}
        aria-controls="room-tools-menu"
        aria-label="Open room tools"
        onClick={() => setIsOpen((open) => !open)}
        className="gap-2 rounded-xl"
      >
        <Wrench className="size-4" />
        Tools
        {(stage !== 'video' || activePanel) && (
          <span className="bg-primary size-2 rounded-full" aria-hidden="true" />
        )}
      </Button>

      {isOpen && (
        <RoomToolsMenu
          groups={groups}
          menuRef={menuRef}
          firstItemRef={firstItemRef}
          onClose={closeMenu}
        />
      )}
    </nav>
  );
}
