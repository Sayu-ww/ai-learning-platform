import { useState, type FormEvent } from 'react';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@shared/ui';
import { useCourseActions, type CourseProgressEntry, type ProgressStatus } from '@units/courses';
import { CourseProgressHistory } from './course-progress-history.component';

interface Props {
  courseId: string;
  entry: CourseProgressEntry;
}

const REVIEW_STATUSES: ProgressStatus[] = ['in_progress', 'review', 'completed', 'needs_repeat'];

export function CourseProgressRow({ courseId, entry }: Props) {
  const [status, setStatus] = useState<ProgressStatus>(entry.status);
  const [feedback, setFeedback] = useState(entry.feedback ?? '');
  const actions = useCourseActions(courseId);
  const learner = entry.learnerName || entry.learnerEmail;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!entry.id) return;
    actions.reviewProgress.mutate({ progressId: entry.id, input: { status, feedback } });
  }

  if (!entry.id) {
    return (
      <div className="grid gap-1 border-t py-4 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="font-medium">{learner}</p>
          <p className="text-muted-foreground text-xs">{entry.lessonTitle}</p>
        </div>
        <span className="text-muted-foreground text-sm">Not started</span>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3 border-t py-4 sm:grid-cols-[1fr_180px_1fr_auto]">
      <div>
        <p className="font-medium">{learner}</p>
        <p className="text-muted-foreground text-xs">{entry.lessonTitle}</p>
      </div>
      <Select
        value={status}
        onValueChange={(nextValue) => {
          const nextStatus = REVIEW_STATUSES.find((value) => value === nextValue);
          if (nextStatus) setStatus(nextStatus);
        }}
      >
        <SelectTrigger aria-label="Review status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {REVIEW_STATUSES.map((value) => (
            <SelectItem key={value} value={value}>
              {value.replace('_', ' ')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Textarea
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        placeholder="Feedback (optional)"
        maxLength={5000}
      />
      <Button type="submit" size="sm" disabled={actions.reviewProgress.isPending}>
        Save
      </Button>
      {actions.reviewProgress.isError && (
        <p role="alert" className="text-destructive text-sm sm:col-span-4">
          Could not save this review.
        </p>
      )}
      <div className="sm:col-span-4">
        <CourseProgressHistory history={entry.history} />
      </div>
    </form>
  );
}
