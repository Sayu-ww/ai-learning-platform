import { Button } from '@shared/ui';

interface Props {
  isAdmin: boolean;
  isReady: boolean;
  isSynchronized: boolean;
  onGather: () => void;
  onPause: () => void;
  onDisableSync: () => void;
}

export function VideoControls({
  isAdmin,
  isReady,
  isSynchronized,
  onGather,
  onPause,
  onDisableSync,
}: Props) {
  return (
    <>
      {isAdmin && (
        <div className="bg-accent text-accent-foreground flex flex-wrap items-center gap-2 rounded-lg p-4">
          <span className="text-sm font-medium">Администратор</span>
          <Button onClick={onGather} size="sm" className="rounded-lg" disabled={!isReady}>
            Собрать всех
          </Button>
          <Button
            onClick={onPause}
            size="sm"
            variant="secondary"
            className="rounded-lg"
            disabled={!isReady}
          >
            Пауза для всех
          </Button>
          {isSynchronized && (
            <Button onClick={onDisableSync} size="sm" variant="outline" className="rounded-lg">
              Отключить синхр.
            </Button>
          )}
        </div>
      )}
      {isSynchronized && (
        <div className="bg-accent text-accent-foreground rounded-lg p-2 text-center text-sm">
          🔄 Режим синхронизации активен
        </div>
      )}
    </>
  );
}
