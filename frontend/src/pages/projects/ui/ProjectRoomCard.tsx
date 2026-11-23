import { FolderOpen } from 'lucide-react';

interface Props {
  name: string;
  count: number;
  onClick: () => void;
}

export function ProjectRoomCard({ name, count, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-card hover:bg-accent flex aspect-square flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-colors"
    >
      <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-2xl">
        <FolderOpen className="size-6" />
      </span>
      <span className="line-clamp-2 text-sm font-semibold">{name}</span>
      <span className="text-muted-foreground text-xs">{count} items</span>
    </button>
  );
}
