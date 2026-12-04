import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Card, CardContent, ConfirmDialog } from '@shared/ui';

interface Props {
  title: string;
  description: string | null | undefined;
  isPublished: boolean;
  sequential: boolean;
  canManage: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  hasUpdateError: boolean;
  hasDeleteError: boolean;
  onToggleSequence: () => void;
  onTogglePublished: () => void;
  onDelete: () => void;
}

export function CourseDetailHeader({
  title,
  description,
  isPublished,
  sequential,
  canManage,
  isUpdating,
  isDeleting,
  hasUpdateError,
  hasDeleteError,
  onToggleSequence,
  onTogglePublished,
  onDelete,
}: Props) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-primary text-xs font-medium">
              {isPublished ? 'Published material' : 'Draft'}
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{title}</h2>
            {description && (
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm">{description}</p>
            )}
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={isUpdating} onClick={onToggleSequence}>
                {sequential ? 'Turn off sequence' : 'Require sequence'}
              </Button>
              <Button disabled={isUpdating} onClick={onTogglePublished}>
                {isPublished ? 'Unpublish' : 'Publish'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete course"
                title="Delete course"
                disabled={isDeleting}
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 className="text-destructive size-4" />
              </Button>
            </div>
          )}
        </div>
        {hasUpdateError && (
          <p role="alert" className="text-destructive text-sm">
            Could not update these settings.
          </p>
        )}
      </CardContent>
      {canManage && (
        <ConfirmDialog
          open={isDeleteOpen}
          title="Delete this course?"
          description={`"${title}" and its topics, materials, and progress will be permanently removed.`}
          confirmLabel="Delete course"
          pendingLabel="Deleting..."
          errorMessage={hasDeleteError ? 'Could not delete this course.' : undefined}
          isPending={isDeleting}
          onOpenChange={setIsDeleteOpen}
          onConfirm={onDelete}
        />
      )}
    </Card>
  );
}
