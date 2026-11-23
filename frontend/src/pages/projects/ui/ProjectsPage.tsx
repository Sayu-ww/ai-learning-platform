import { FolderKanban } from 'lucide-react';
import { ProjectWorkspace } from './ProjectWorkspace';

export default function ProjectsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-sm font-medium">Your learning workspace</p>
        <h1 className="mt-1 flex items-center gap-2 text-3xl font-semibold tracking-tight">
          <FolderKanban className="size-7" />
          Projects
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          Keep files, notes, room messages, AI responses, and course references together.
        </p>
      </header>
      <ProjectWorkspace />
    </div>
  );
}
