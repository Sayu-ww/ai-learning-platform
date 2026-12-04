import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  Label,
} from '@shared/ui';

interface Props {
  open: boolean;
  videoUrl: string;
  videoError: string | null;
  isSaving: boolean;
  hasSaveError: boolean;
  onOpenChange: (open: boolean) => void;
  onVideoUrlChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function AddVideoDialog({
  open,
  videoUrl,
  videoError,
  isSaving,
  hasSaveError,
  onOpenChange,
  onVideoUrlChange,
  onSubmit,
}: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-xl font-semibold">{t('roomSession.addVideo')}</DialogTitle>
        <DialogDescription>
          {t('roomSession.videoDialogDescription')}
        </DialogDescription>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="video-url">{t('roomSession.videoLink')}</Label>
            <Input
              id="video-url"
              type="url"
              required
              value={videoUrl}
              onChange={(event) => onVideoUrlChange(event.target.value)}
              placeholder={t('roomSession.videoUrlPlaceholder')}
            />
          </div>
          {(videoError || hasSaveError) && (
            <p role="alert" className="text-destructive text-sm">
              {videoError || t('roomSession.videoSaveError')}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!videoUrl || isSaving} className="rounded-xl">
              {isSaving ? t('common.saving') : t('roomSession.addVideo')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
