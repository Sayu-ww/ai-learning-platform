import { AlertCircle } from 'lucide-react';
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui';
import { useOrganizationSpacesQuery } from '../service/organizations.query';
import { useOrganizationWorkspaceStore } from '../service/organization-workspace.store';

export function WorkspaceSwitcher() {
  const { data: spaces, isLoading, isError } = useOrganizationSpacesQuery();
  const activeSpaceId = useOrganizationWorkspaceStore((state) => state.activeSpaceId);
  const setActiveSpaceId = useOrganizationWorkspaceStore((state) => state.setActiveSpaceId);
  const selectableSpaces =
    spaces?.filter(
      (space) =>
        space.type === 'personal' || (space.status === 'active' && !space.branch?.archivedAt),
    ) ?? [];
  const selectedSpaceId = selectableSpaces.some((space) => space.id === activeSpaceId)
    ? activeSpaceId
    : 'personal';

  if (isError) {
    return (
      <span
        role="alert"
        aria-label="Workspaces could not be loaded"
        title="Workspaces could not be loaded"
        className="text-destructive inline-flex items-center gap-1 text-xs"
      >
        <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
        <span className="max-sm:hidden">Workspaces could not be loaded.</span>
      </span>
    );
  }

  return (
    <div className="min-w-0 max-sm:w-32 sm:min-w-40">
      <Label htmlFor="active-workspace" className="sr-only">
        Active learning space
      </Label>
      <Select
        value={selectedSpaceId}
        disabled={isLoading || selectableSpaces.length === 0}
        onValueChange={setActiveSpaceId}
      >
        <SelectTrigger
          id="active-workspace"
          aria-label="Active learning space"
          className="max-w-full rounded-lg"
        >
          <SelectValue className="truncate" />
        </SelectTrigger>
        <SelectContent>
          {selectableSpaces.map((space) => (
            <SelectItem key={space.id} value={space.id}>
              {space.type === 'personal'
                ? space.name
                : `${space.organization.name} - ${space.branch?.name ?? 'Company'}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
