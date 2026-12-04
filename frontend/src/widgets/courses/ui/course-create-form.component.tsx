import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Textarea,
} from '@shared/ui';
import { useCourseActions } from '@units/courses';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId?: string;
  onCreated: (courseId: string) => void;
}

export function CourseCreateForm({ open, onOpenChange, branchId, onCreated }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const actions = useCourseActions();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setTitle('');
      setDescription('');
      actions.create.reset();
    }
    onOpenChange(nextOpen);
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    actions.create.mutate(
      { title: title.trim(), description, ...(branchId ? { branchId } : {}) },
      {
        onSuccess: (course) => {
          handleOpenChange(false);
          onCreated(course.id);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('courseEditor.createTitle')}</DialogTitle>
          <DialogDescription>{t('courseEditor.createDescription')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t('courseEditor.titlePlaceholder')}
            maxLength={255}
            required
          />
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t('courseEditor.descriptionPlaceholder')}
            maxLength={5000}
          />
          {actions.create.isError && (
            <p role="alert" className="text-destructive text-sm">
              {t('courseEditor.createError')}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!title.trim() || actions.create.isPending}>
              {actions.create.isPending ? t('courseEditor.creating') : t('common.create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
