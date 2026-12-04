import { useState } from 'react';
import { Button, ConfirmDialog } from '@shared/ui';
import type { Lesson } from '@units/courses';
import { CourseLessonEditDialog } from './course-lesson-edit-dialog.component';

interface Props {
  courseId: string;
  lesson: Lesson;
  isArchiving: boolean;
  hasArchiveError: boolean;
  onArchive: (onSuccess: () => void) => void;
}

export function CourseLessonManageActions({
  courseId,
  lesson,
  isArchiving,
  hasArchiveError,
  onArchive,
}: Props) {
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {lesson.materialType === 'text' && (
          <CourseLessonEditDialog courseId={courseId} lesson={lesson} />
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isArchiving}
          onClick={() => setIsArchiveOpen(true)}
        >
          Archive material
        </Button>
      </div>
      <ConfirmDialog
        open={isArchiveOpen}
        title="Archive this material?"
        description={`"${lesson.title}" will be hidden from this learning plan.`}
        confirmLabel="Archive material"
        pendingLabel="Archiving..."
        errorMessage={hasArchiveError ? 'Could not archive this material.' : undefined}
        isPending={isArchiving}
        onOpenChange={setIsArchiveOpen}
        onConfirm={() => onArchive(() => setIsArchiveOpen(false))}
      />
    </>
  );
}
