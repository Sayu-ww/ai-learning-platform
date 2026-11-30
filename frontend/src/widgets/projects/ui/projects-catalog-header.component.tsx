import { FolderKanban } from 'lucide-react';

export function ProjectsCatalogHeader() {
  return (
    <header>
      <p className="text-primary text-sm font-medium">Your learning workspace</p>
      <h1 className="mt-1 flex items-center gap-2 text-3xl font-semibold tracking-tight">
        <FolderKanban className="size-7" />
        Projects
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
        Find and organize your learning projects.
      </p>
    </header>
  );
}
