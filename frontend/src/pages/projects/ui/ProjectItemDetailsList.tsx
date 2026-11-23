import { ArrowLeft, Trash2 } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import { FileAttachment } from '@units/files';
import { useDeleteProjectItemMutation } from '@units/projects';
import type { ProjectItem } from '@units/projects';

interface Props {
  projectId: string;
  group: { name: string; items: ProjectItem[] };
  onBack: () => void;
}

export function ProjectItemDetailsList({ projectId, group, onBack }: Props) {
  const remove = useDeleteProjectItemMutation(projectId);

  return (
    <section className="space-y-4">
      <header className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Back to rooms"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h3 className="font-semibold">{group.name}</h3>
          <p className="text-muted-foreground text-xs">{group.items.length} saved items</p>
        </div>
      </header>
      <div className="space-y-3">
        {group.items.map((item) => (
          <Card key={item.id} className="rounded-2xl">
            <CardContent className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 space-y-2">
                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                  {item.type.replace('_', ' ')}
                </p>
                <h4 className="font-medium">
                  {item.title ||
                    item.file?.filename ||
                    item.course?.title ||
                    item.lesson?.title ||
                    'Saved material'}
                </h4>
                {item.file && <FileAttachment file={item.file} roomId={item.roomId ?? undefined} />}
                {item.message?.content && (
                  <p className="whitespace-pre-wrap text-sm">{item.message.content}</p>
                )}
                {item.message?.attachments.map((file) =>
                  file ? (
                    <FileAttachment key={file.id} file={file} roomId={item.roomId ?? undefined} />
                  ) : null,
                )}
                {item.content && <p className="whitespace-pre-wrap text-sm">{item.content}</p>}
                {item.lesson && <p className="text-sm">Lesson: {item.lesson.title}</p>}
                {item.videoUrl && (
                  <a
                    className="text-primary text-sm underline"
                    href={item.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open saved video
                  </a>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove item from project"
                disabled={remove.isPending && remove.variables === item.id}
                onClick={() => remove.mutate(item.id)}
              >
                <Trash2 className="text-destructive size-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
        {remove.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not remove the item.
          </p>
        )}
      </div>
    </section>
  );
}
