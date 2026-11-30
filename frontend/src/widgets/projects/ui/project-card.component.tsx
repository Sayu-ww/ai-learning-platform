import { ArrowUpRight, FolderKanban } from 'lucide-react';
import { Link } from 'react-router';
import { Card, CardContent } from '@shared/ui';
import type { Project } from '@units/projects';

interface Props {
  project: Project;
}

export function ProjectCard({ project }: Props) {
  const updatedAt = new Date(project.updatedAt).toLocaleDateString();

  return (
    <Link
      to={`/projects/${encodeURIComponent(project.id)}`}
      className="focus-visible:ring-ring group rounded-2xl outline-none focus-visible:ring-2"
    >
      <Card className="group-hover:border-primary/40 group-hover:bg-accent/30 h-full min-h-44 rounded-2xl transition-colors">
        <CardContent className="flex h-full flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
              <FolderKanban className="size-5" />
            </span>
            <ArrowUpRight className="text-muted-foreground size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <h2 className="mt-5 line-clamp-2 font-semibold">{project.name}</h2>
          <p className="text-muted-foreground mt-2 line-clamp-2 flex-1 text-sm">
            {project.description || `Updated ${updatedAt}`}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
