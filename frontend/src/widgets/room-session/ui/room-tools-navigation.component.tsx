import { AnimatedIcon, Button } from '@shared/ui';
import type { RoomToolId } from '@units/room-tools';
import { useTranslation } from 'react-i18next';
import {
  getRoomToolGroups,
  type RoomPanel,
  type RoomStage,
} from '../lib/room-tools-navigation.lib';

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
  const { t } = useTranslation();
  const groups = getRoomToolGroups(stage, activePanel, onStageChange, onPanelToggle, enabledTools);

  return (
    <nav
      aria-label={t('roomTools.navigation')}
      className="flex max-w-full flex-row gap-2 overflow-x-auto xl:flex-col"
    >
      {groups.map((group) => (
        <div key={group.label} role="group" aria-label={t(`roomTools.${group.label}`, group.label)}>
          <div className="flex gap-2 xl:flex-col">
            {group.items.map(({ id, label, Icon, isActive, onSelect }) => {
              const accessibleLabel = t(`roomTools.${id}`, label);
              return (
                <Button
                  key={id}
                  type="button"
                  size="icon"
                  variant={isActive ? 'secondary' : 'ghost'}
                  aria-label={accessibleLabel}
                  aria-pressed={isActive}
                  title={accessibleLabel}
                  onClick={onSelect}
                  className="shrink-0 rounded-xl"
                >
                  <AnimatedIcon icon={Icon} motion={id === 'video' ? 'toggle' : 'lift'} size={20} />
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
