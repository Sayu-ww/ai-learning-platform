import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';

interface Props {
  open: boolean;
  title: string;
  description: string;
  isPending: boolean;
  error: unknown;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function OrganizationMemberConfirmationDialog({
  open,
  title,
  description,
  isPending,
  error,
  onOpenChange,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm} disabled={isPending}>
            Confirm
          </Button>
        </div>
        {error != null && (
          <p role="alert" className="text-destructive text-sm">
            {getOrganizationErrorMessage(error, 'Could not change organization membership.')}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
