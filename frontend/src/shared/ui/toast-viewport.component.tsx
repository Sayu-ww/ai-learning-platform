import { useSyncExternalStore } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  dismissToast,
  getToastsSnapshot,
  subscribeToasts,
} from '@shared/service/notifications/toast.service';

const TONE_STYLES = {
  error: 'border-destructive/30 text-destructive',
  success: 'border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
  info: 'border-border text-foreground',
};

const TONE_ICONS = {
  error: XCircle,
  success: CheckCircle2,
  info: Info,
};

export function ToastViewport() {
  const { t } = useTranslation();
  const toasts = useSyncExternalStore(subscribeToasts, getToastsSnapshot, getToastsSnapshot);

  return (
    <aside
      aria-label={t('notifications.title')}
      className="z-100 pointer-events-none fixed right-3 top-3 flex max-h-[calc(100vh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-2 overflow-y-auto sm:right-5 sm:top-5"
    >
      {toasts.map((toast) => {
        const Icon = TONE_ICONS[toast.tone];
        return (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={`bg-card/95 pointer-events-auto flex items-start gap-3 rounded-xl border p-3 shadow-lg backdrop-blur ${TONE_STYLES[toast.tone]}`}
          >
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="text-foreground min-w-0 flex-1 text-sm">
              {t(toast.messageKey, toast.values)}
            </p>
            <button
              type="button"
              aria-label={t('notifications.dismiss')}
              onClick={() => dismissToast(toast.id)}
              className="text-muted-foreground hover:text-foreground -mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-lg"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </aside>
  );
}
