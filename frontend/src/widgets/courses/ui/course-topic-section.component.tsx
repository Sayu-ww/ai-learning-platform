import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Card, CardContent, ConfirmDialog } from '@shared/ui';
import { useCourseActions, type CourseRole, type CourseTopic } from '@units/courses';
import { CourseLessonCard } from './course-lesson-card.component';
import { CourseLessonForm } from './course-lesson-form.component';

interface Props {
  courseId: string;
  topic: CourseTopic;
  role: CourseRole;
}

export function CourseTopicSection({ courseId, topic, role }: Props) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const canManage = role !== 'student';
  const actions = useCourseActions(courseId);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{topic.title}</h3>
        {canManage && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete topic ${topic.title}`}
            title="Delete topic"
            disabled={actions.deleteTopic.isPending}
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash2 className="text-destructive size-4" />
          </Button>
        )}
      </div>
      {topic.documents.length > 0 && (
        <div className="max-h-[42rem] space-y-3 overflow-y-auto pr-2">
          {topic.documents.map((document) => (
            <CourseLessonCard key={document.id} courseId={courseId} lesson={document} role={role} />
          ))}
        </div>
      )}
      {!topic.documents.length && (
        <Card>
          <CardContent className="text-muted-foreground p-4 text-sm">
            No documents in this topic yet.
          </CardContent>
        </Card>
      )}
      {canManage && <CourseLessonForm courseId={courseId} topicId={topic.id} />}
      {canManage && (
        <ConfirmDialog
          open={isDeleteOpen}
          title="Delete this topic?"
          description={`"${topic.title}" and its materials will be archived.`}
          confirmLabel="Delete topic"
          pendingLabel="Deleting..."
          errorMessage={actions.deleteTopic.isError ? 'Could not delete this topic.' : undefined}
          isPending={actions.deleteTopic.isPending}
          onOpenChange={setIsDeleteOpen}
          onConfirm={() =>
            actions.deleteTopic.mutate(topic.id, { onSuccess: () => setIsDeleteOpen(false) })
          }
        />
      )}
    </section>
  );
}
