import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import { useCreateProjectMutation } from '@units/projects';
import { CreateProjectForm } from './create-project-form.component';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProjectDialog({ open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createProject = useCreateProjectMutation();
  const [name, setName] = useState('');

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName('');
      createProject.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const projectName = name.trim();
    if (!projectName) return;

    createProject.mutate(
      { name: projectName },
      {
        onSuccess: (project) => {
          handleOpenChange(false);
          navigate(`/projects/${encodeURIComponent(project.id)}`);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('projectsPage.createTitle')}</DialogTitle>
          <DialogDescription>{t('projectsPage.createDescription')}</DialogDescription>
        </DialogHeader>
        <CreateProjectForm
          name={name}
          isCreating={createProject.isPending}
          hasError={createProject.isError}
          onNameChange={setName}
          onSubmit={handleSubmit}
        />
        <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
          {t('common.cancel')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
