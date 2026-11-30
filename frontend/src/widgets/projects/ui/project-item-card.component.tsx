import {
  BookOpen,
  FileText,
  MessageSquare,
  Play,
  Sparkles,
  StickyNote,
  Trash2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import { FileAttachment } from '@units/files';
import type { ProjectFile } from '@units/files';
import type { ProjectItem, ProjectItemType } from '@units/projects';

interface Props {
  item: ProjectItem;
  isRemoving: boolean;
  onRemove: () => void;
}

const ITEM_PRESENTATION: Record<ProjectItemType, { label: string; icon: LucideIcon }> = {
  note: { label: 'Note', icon: StickyNote },
  file: { label: 'File', icon: FileText },
  room_message: { label: 'Room message', icon: MessageSquare },
  ai_response: { label: 'AI response', icon: Sparkles },
  course: { label: 'Course', icon: BookOpen },
  video: { label: 'Video', icon: Play },
};

export function ProjectItemCard({ item, isRemoving, onRemove }: Props) {
  const { label, icon: ItemIcon } = ITEM_PRESENTATION[item.type];
  const title =
    item.title ||
    item.file?.filename ||
    item.lesson?.title ||
    item.course?.title ||
    (item.type === 'room_message' ? 'Saved room message' : 'Saved material');
  const preview = item.content || item.message?.content;
  const files = [
    ...(item.file ? [item.file] : []),
    ...(item.message?.attachments.filter((file): file is ProjectFile => file !== null) ?? []),
  ];
  const savedDate = new Date(item.createdAt).toLocaleDateString();

  return (
    <Card className="rounded-2xl">
      <CardContent className="space-y-3 p-4">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="bg-accent text-accent-foreground grid size-9 shrink-0 place-items-center rounded-xl">
              <ItemIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-muted-foreground text-xs font-medium">{label}</span>
                {item.room && (
                  <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
                    {item.room.name}
                  </span>
                )}
              </div>
              <h3 className="mt-1 break-words font-semibold">{title}</h3>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${title} from project`}
            disabled={isRemoving}
            onClick={onRemove}
            className="size-9 shrink-0"
          >
            <Trash2 className="text-destructive size-4" />
          </Button>
        </header>

        {preview && (
          <p className="text-muted-foreground line-clamp-3 whitespace-pre-wrap text-sm">
            {preview}
          </p>
        )}
        {item.course && (
          <p className="text-muted-foreground text-sm">
            {item.lesson ? `Lesson: ${item.lesson.title} · ` : ''}
            {item.course.title}
          </p>
        )}
        {files.map((file) => (
          <FileAttachment key={file.id} file={file} roomId={item.roomId ?? undefined} compact />
        ))}
        {item.videoUrl && (
          <a
            className="text-primary inline-flex text-sm font-medium underline underline-offset-4"
            href={item.videoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open saved video
          </a>
        )}
        <p className="text-muted-foreground border-border/70 border-t pt-2 text-xs">
          Saved {savedDate}
        </p>
      </CardContent>
    </Card>
  );
}
