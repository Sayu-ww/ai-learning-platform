import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import { useTranslation } from 'react-i18next';
import { ProjectAddItemForm } from './project-add-item-form.component';

interface Props {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddProjectItemDialog({ projectId, open, onOpenChange }: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('projectsPage.addMaterial')}</DialogTitle>
          <DialogDescription>{t('projectsPage.addDescription')}</DialogDescription>
        </DialogHeader>
        <ProjectAddItemForm projectId={projectId} onSuccess={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
