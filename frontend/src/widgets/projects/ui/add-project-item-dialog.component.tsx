import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import { ProjectAddItemForm } from './project-add-item-form.component';

interface Props {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddProjectItemDialog({ projectId, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add material</DialogTitle>
          <DialogDescription>Save a note, file, or course reference to this project.</DialogDescription>
        </DialogHeader>
        <ProjectAddItemForm projectId={projectId} onSuccess={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
