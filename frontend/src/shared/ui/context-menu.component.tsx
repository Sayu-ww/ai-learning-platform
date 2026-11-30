import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';

export interface ContextMenuAction {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface Props {
  label: string;
  actions: ContextMenuAction[];
  children: ReactNode;
  className?: string;
}

interface Position {
  left: number;
  top: number;
}

export function ContextMenu({ label, actions, children, className }: Props) {
  const [position, setPosition] = useState<Position | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setPosition(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPosition(null);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [position]);

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const menuHeight = Math.min(actions.length * 40 + 12, window.innerHeight - 16);
    setPosition({
      left: Math.max(8, Math.min(event.clientX, window.innerWidth - 224)),
      top: Math.max(8, Math.min(event.clientY, window.innerHeight - menuHeight - 8)),
    });
  };

  return (
    <div className={className} onContextMenu={handleContextMenu}>
      {children}
      {position && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={label}
          className="bg-popover text-popover-foreground fixed z-50 min-w-52 rounded-xl border p-1.5 shadow-xl"
          style={{ left: position.left, top: position.top }}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              disabled={action.disabled}
              className="hover:bg-accent w-full rounded-lg px-3 py-2 text-left text-sm disabled:opacity-50"
              onClick={() => {
                setPosition(null);
                action.onSelect();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
