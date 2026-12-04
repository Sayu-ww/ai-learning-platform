import { useState } from 'react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import type { CreateRoomRequest } from '@units/rooms';

interface Props {
  open: boolean;
  isCreating: boolean;
  hasError: boolean;
  branchId?: string;
  onOpenChange: (open: boolean) => void;
  onCreate: (room: CreateRoomRequest, onSuccess: () => void) => void;
}

export function CreateRoomDialog({
  open,
  isCreating,
  hasError,
  branchId,
  onOpenChange,
  onCreate,
}: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CreateRoomRequest['type']>('private');
  const [allowGuests, setAllowGuests] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCreate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        type: branchId ? 'private' : type,
        isPermanent: true,
        allowGuests: type === 'private' && allowGuests,
        ...(branchId ? { branchId } : {}),
      },
      () => {
        setName('');
        setDescription('');
        setAllowGuests(false);
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="space-y-2 pr-8">
          <DialogTitle className="text-xl font-semibold">{t('roomsPage.createTitle')}</DialogTitle>
          <DialogDescription>
            {branchId
              ? t('roomsPage.organizationRoomDescription')
              : t('roomsPage.createDescription')}
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="room-name">{t('roomsPage.nameLabel')}</Label>
            <Input
              id="room-name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-description">{t('roomsPage.descriptionLabel')}</Label>
            <Input
              id="room-description"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          {!branchId && (
            <div className="space-y-2">
              <Label htmlFor="room-visibility">{t('roomsPage.visibility')}</Label>
              <Select
                value={type}
                onValueChange={(value) => setType(value === 'public' ? 'public' : 'private')}
              >
                <SelectTrigger id="room-visibility" aria-label={t('roomsPage.visibility')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">{t('roomsPage.privateVisibility')}</SelectItem>
                  <SelectItem value="public">{t('roomsPage.publicVisibility')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {(branchId || type === 'private') && (
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={allowGuests}
                onChange={(event) => setAllowGuests(event.target.checked)}
                className="mt-1"
              />
              <span>
                <span className="block font-medium">{t('roomsPage.allowGuests')}</span>
                <span className="text-muted-foreground block text-xs">
                  {t('roomsPage.guestHelp')}
                </span>
              </span>
            </label>
          )}
          {hasError && (
            <p role="alert" className="text-destructive text-sm">
              {t('roomsPage.createError')}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? t('roomsPage.creating') : t('roomsPage.createButton')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
