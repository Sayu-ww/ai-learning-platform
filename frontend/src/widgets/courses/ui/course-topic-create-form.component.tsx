import { useState, type FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import { useCourseActions } from '@units/courses';

interface Props {
  courseId: string;
}

export function CourseTopicCreateForm({ courseId }: Props) {
  const [title, setTitle] = useState('');
  const actions = useCourseActions(courseId);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const topicTitle = title.trim();
    if (!topicTitle) return;
    actions.createTopic.mutate(
      { title: topicTitle },
      { onSuccess: () => setTitle('') },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 rounded-2xl border p-4">
      <Input
        aria-label="New topic name"
        placeholder="New topic"
        maxLength={255}
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="min-w-48 flex-1"
      />
      <Button type="submit" disabled={!title.trim() || actions.createTopic.isPending}>
        {actions.createTopic.isPending ? 'Adding…' : 'Add topic'}
      </Button>
      {actions.createTopic.isError && (
        <p role="alert" className="text-destructive w-full text-sm">
          Could not add this topic.
        </p>
      )}
    </form>
  );
}
