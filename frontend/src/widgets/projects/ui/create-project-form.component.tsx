import type { FormEvent } from 'react';
import { FolderPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Input } from '@shared/ui';

interface Props {
  name: string;
  isCreating: boolean;
  hasError: boolean;
  onNameChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function CreateProjectForm({ name, isCreating, hasError, onNameChange, onSubmit }: Props) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <form onSubmit={onSubmit} className="flex gap-2">
        <Input
          aria-label={t('projectsPage.projectName')}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder={t('projectsPage.projectNamePlaceholder')}
          maxLength={120}
        />
        <Button
          type="submit"
          size="icon"
          aria-label={t('projectsPage.createTitle')}
          disabled={!name.trim() || isCreating}
        >
          <FolderPlus className="size-4" />
        </Button>
      </form>
      {hasError && (
        <p role="alert" className="text-destructive text-sm">
          {t('projectsPage.createError')}
        </p>
      )}
    </div>
  );
}
