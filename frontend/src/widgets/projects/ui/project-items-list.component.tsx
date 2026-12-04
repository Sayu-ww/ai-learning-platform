import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Button, Input } from '@shared/ui';
import { useDeleteProjectItemMutation } from '@units/projects';
import type { ProjectItem } from '@units/projects';
import { filterProjectItems, type ProjectItemFilter } from '../lib/filter-project-items.util';
import { AddMaterialTile } from './add-material-tile.component';
import { AddProjectItemDialog } from './add-project-item-dialog.component';
import { ProjectItemCard } from './project-item-card.component';

interface Props {
  projectId: string;
  items: ProjectItem[];
}

const ITEM_FILTERS: Array<{ value: ProjectItemFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'note', label: 'Notes' },
  { value: 'file', label: 'Files' },
  { value: 'room_message', label: 'Messages' },
  { value: 'ai_response', label: 'AI responses' },
  { value: 'course', label: 'Courses' },
  { value: 'video', label: 'Videos' },
];

export function ProjectItemsList({ projectId, items }: Props) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<ProjectItemFilter>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const remove = useDeleteProjectItemMutation(projectId);
  const visibleItems = useMemo(
    () => filterProjectItems(items, search, activeFilter),
    [activeFilter, items, search],
  );
  const filters = ITEM_FILTERS.filter(
    ({ value }) => value === 'all' || items.some((item) => item.type === value),
  ).map(({ value, label }) => ({
    value,
    label,
    count: value === 'all' ? items.length : items.filter((item) => item.type === value).length,
  }));

  return (
    <section aria-labelledby="saved-materials-heading" className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="saved-materials-heading" className="font-semibold">
            Saved materials
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {items.length} {items.length === 1 ? 'item' : 'items'} in this project
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="saved-material-search" className="sr-only">
            Search saved materials
          </label>
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="saved-material-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search materials..."
            className="pl-10"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter saved materials by type"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {filters.map(({ value, label, count }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={activeFilter === value ? 'secondary' : 'outline'}
            aria-pressed={activeFilter === value}
            onClick={() => setActiveFilter(value)}
            className="shrink-0"
          >
            {label}
            <span className="ml-1 text-xs opacity-70">{count}</span>
          </Button>
        ))}
      </div>

      {remove.isError && (
        <p role="alert" className="text-destructive text-sm">
          Could not remove the item.
        </p>
      )}
      {!items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <AddMaterialTile onClick={() => setIsAddOpen(true)} />
        </div>
      ) : visibleItems.length ? (
        <div className="grid max-h-[42rem] gap-3 overflow-y-auto pr-2 xl:grid-cols-2">
          <AddMaterialTile onClick={() => setIsAddOpen(true)} />
          {visibleItems.map((item) => (
            <ProjectItemCard
              key={item.id}
              item={item}
              isRemoving={remove.isPending && remove.variables === item.id}
              onRemove={() => remove.mutate(item.id)}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <AddMaterialTile onClick={() => setIsAddOpen(true)} />
          <p className="text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm sm:col-span-1 xl:col-span-2">
            No materials match your search and filter.
          </p>
        </div>
      )}
      <AddProjectItemDialog
        projectId={projectId}
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
      />
    </section>
  );
}
