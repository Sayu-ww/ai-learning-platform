import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationActions } from '../service/organizations.query';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OrganizationCreationForm({ open, onOpenChange }: Props) {
  const [name, setName] = useState('');
  const [branchName, setBranchName] = useState('');
  const actions = useOrganizationActions();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName('');
      setBranchName('');
      actions.create.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.create.mutate(
      { name: name.trim(), ...(branchName.trim() ? { branchName: branchName.trim() } : {}) },
      {
        onSuccess: () => {
          handleOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create an organization</DialogTitle>
          <DialogDescription>
            Your account becomes the first company administrator. You can rename the organization
            and add branches later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2 sm:">
<div className="space-y-2 w-full">
            <Label htmlFor="organization-name">Organization name</Label>
            <Input
              id="organization-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={160}
              required
            />
          </div>
          <div className="space-y-2 w-full">
            <Label htmlFor="organization-branch">First branch</Label>
            <Input
              id="organization-branch"
              value={branchName}
              onChange={(event) => setBranchName(event.target.value)}
              maxLength={160}
              placeholder="Main branch"
            />

            
          </div>
          {actions.create.isError && (
            <p role="alert" className="text-destructive text-sm sm:col-span-2">
              {getOrganizationErrorMessage(actions.create.error, 'Could not create organization.')}
            </p>
          )}
          </div>
          
          <div className="flex justify-center gap-2 sm:col-span-2">
            <Button className='w-full' type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button className='w-full' type="submit" disabled={!name.trim() || actions.create.isPending}>
              {actions.create.isPending ? 'Creating...' : 'Create organization'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
