import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationActions } from '../service/organizations.query';

interface Props {
  organizationId: string;
  branchId: string;
}

export function OrganizationArchiveBranchAction({ organizationId, branchId }: Props) {
  const [confirmArchive, setConfirmArchive] = useState(false);
  const actions = useOrganizationActions();

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setConfirmArchive(true)}>
        Archive branch
      </Button>
      <Dialog open={confirmArchive} onOpenChange={setConfirmArchive}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archive this branch?</DialogTitle>
            <DialogDescription>
              New members can no longer join. Existing learning records and rooms are retained.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setConfirmArchive(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() =>
                actions.archiveBranch.mutate(
                  { organizationId, branchId },
                  { onSuccess: () => setConfirmArchive(false) },
                )
              }
              disabled={actions.archiveBranch.isPending}
            >
              Archive branch
            </Button>
          </div>
          {actions.archiveBranch.isError && (
            <p role="alert" className="text-destructive text-sm">
              {getOrganizationErrorMessage(
                actions.archiveBranch.error,
                'Could not archive branch.',
              )}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
