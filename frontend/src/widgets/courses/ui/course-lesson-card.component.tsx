import { Button, Card, CardContent } from '@shared/ui';
import { DownloadFileButton } from '@units/files';
import { useCourseActions, type Lesson, type CourseRole } from '@units/courses';
import { CourseProgressHistory } from './course-progress-history.component';
import { CourseMarkdownContent } from './course-markdown-content.component';
import { CourseLessonManageActions } from './course-lesson-manage-actions.component';

interface Props {
  courseId: string;
  lesson: Lesson;
  role: CourseRole;
}

const STATUS_LABELS = {
  not_started: 'Not started',
  in_progress: 'In progress',
  review: 'Waiting for teacher',
  completed: 'Completed',
  needs_repeat: 'Needs another attempt',
} as const;

export function CourseLessonCard({ courseId, lesson, role }: Props) {
  const actions = useCourseActions(courseId);
  const canManage = role !== 'student';
  const status = lesson.progress?.status ?? 'not_started';
  const isComplete = status === 'completed';

  function updateProgress(nextStatus: 'in_progress' | 'review' | 'completed') {
    actions.updateProgress.mutate({
      lessonId: lesson.id,
      input: { status: nextStatus },
    });
  }

  return (
    <Card className={lesson.isLocked ? 'opacity-60' : undefined}>
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold">{lesson.title}</h3>
            {lesson.description && (
              <p className="text-muted-foreground mt-1 text-sm">{lesson.description}</p>
            )}
          </div>
          <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs">
            {lesson.isLocked ? 'Locked' : STATUS_LABELS[status]}
          </span>
        </div>
        {lesson.materialType === 'text' && lesson.content && (
          <CourseMarkdownContent content={lesson.content} />
        )}
        {lesson.url && (
          <a
            className="text-primary break-all text-sm underline"
            href={lesson.url}
            target="_blank"
            rel="noreferrer"
          >
            Open learning link
          </a>
        )}
        {lesson.fileId && (
          <DownloadFileButton
            fileId={lesson.fileId}
            filename={lesson.fileName ?? 'Learning material'}
          />
        )}
        {lesson.progress?.feedback && (
          <p className="bg-muted rounded-lg p-3 text-sm">
            Teacher feedback: {lesson.progress.feedback}
          </p>
        )}
        {lesson.progress && <CourseProgressHistory history={lesson.progress.history} />}
        {canManage && (
          <CourseLessonManageActions
            courseId={courseId}
            lesson={lesson}
            isArchiving={actions.archiveLesson.isPending}
            hasArchiveError={actions.archiveLesson.isError}
            onArchive={(onSuccess) => actions.archiveLesson.mutate(lesson.id, { onSuccess })}
          />
        )}
        {!canManage && !lesson.isLocked && (
          <div className="flex flex-wrap gap-2">
            {status === 'not_started' && (
              <Button size="sm" onClick={() => updateProgress('in_progress')}>
                Start
              </Button>
            )}
            {lesson.requiresReview && (status === 'in_progress' || status === 'needs_repeat') && (
              <Button size="sm" onClick={() => updateProgress('review')}>
                {status === 'needs_repeat' ? 'Resubmit' : 'Submit for review'}
              </Button>
            )}
            {!lesson.requiresReview && status !== 'completed' && (
              <Button size="sm" onClick={() => updateProgress('completed')}>
                Mark complete
              </Button>
            )}
            {isComplete && (
              <span className="text-sm font-medium">You completed this material.</span>
            )}
          </div>
        )}
        {actions.updateProgress.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not update your progress.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
