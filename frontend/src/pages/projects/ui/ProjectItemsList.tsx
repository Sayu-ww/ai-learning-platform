import { useMemo, useState } from 'react';
import type { ProjectItem } from '@units/projects';
import { ProjectItemDetailsList } from './ProjectItemDetailsList';
import { ProjectRoomCard } from './ProjectRoomCard';

interface Props {
  projectId: string;
  items: ProjectItem[];
}

interface RoomGroup {
  id: string;
  name: string;
  items: ProjectItem[];
}

export function ProjectItemsList({ projectId, items }: Props) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const groups = useMemo(() => groupItemsByRoom(items), [items]);
  const selectedGroup = groups.find((group) => group.id === selectedRoomId);

  if (!items.length) {
    return (
      <p className="text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm">
        No materials saved in this project yet.
      </p>
    );
  }

  if (selectedGroup) {
    return (
      <ProjectItemDetailsList
        projectId={projectId}
        group={selectedGroup}
        onBack={() => setSelectedRoomId(null)}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {groups.map((group) => (
        <ProjectRoomCard
          key={group.id}
          name={group.name}
          count={group.items.length}
          onClick={() => setSelectedRoomId(group.id)}
        />
      ))}
    </div>
  );
}

function groupItemsByRoom(items: ProjectItem[]): RoomGroup[] {
  const groups = new Map<string, RoomGroup>();
  for (const item of items) {
    const id = item.roomId ?? 'other';
    const group = groups.get(id) ?? {
      id,
      name: item.room?.name ?? 'Other materials',
      items: [],
    };
    group.items.push(item);
    groups.set(id, group);
  }
  return [...groups.values()];
}
