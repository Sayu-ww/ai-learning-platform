import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Input, Textarea } from '@shared/ui';
import { useAddProjectItemMutation } from '@units/projects';
import { ProjectReferencePicker } from './project-reference-picker.component';

interface Props {
  projectId: string;
  onSuccess?: () => void;
}

type ItemMode = 'note' | 'file' | 'course';

export function ProjectAddItemForm({ projectId, onSuccess }: Props) {
  const [mode, setMode] = useState<ItemMode>('note');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fileId, setFileId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const addItem = useAddProjectItemMutation(projectId);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const item =
      mode === 'file'
        ? { type: 'file' as const, fileId, title: title.trim() || undefined }
        : mode === 'course'
          ? {
              type: 'course' as const,
              courseId,
              lessonId: lessonId || undefined,
              title: title.trim() || undefined,
            }
          : { type: 'note' as const, title: title.trim() || undefined, content };
    addItem.mutate(item, {
      onSuccess: () => {
        setTitle('');
        setContent('');
        setFileId('');
        setCourseId('');
        setLessonId('');
        onSuccess?.();
      },
    });
  };

  const isReady =
    mode === 'note'
      ? Boolean(content.trim())
      : mode === 'file'
        ? Boolean(fileId)
        : Boolean(courseId);

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border p-4">
      <div className="flex flex-wrap gap-2">
        {(['note', 'file', 'course'] as const).map((value) => (
          <Button
            key={value}
            type="button"
            variant={mode === value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode(value)}
            className="capitalize"
          >
            {value}
          </Button>
        ))}
      </div>
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Title (optional)"
        maxLength={255}
      />
      {mode === 'note' && (
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a note..."
          maxLength={100000}
        />
      )}
      {mode === 'file' && (
        <ProjectReferencePicker
          mode="file"
          fileId={fileId}
          courseId={courseId}
          lessonId={lessonId}
          onFileChange={setFileId}
          onCourseChange={setCourseId}
          onLessonChange={setLessonId}
        />
      )}
      {mode === 'course' && (
        <ProjectReferencePicker
          mode="course"
          fileId={fileId}
          courseId={courseId}
          lessonId={lessonId}
          onFileChange={setFileId}
          onCourseChange={(id) => {
            setCourseId(id);
            setLessonId('');
          }}
          onLessonChange={setLessonId}
        />
      )}
      {addItem.isError && (
        <p role="alert" className="text-destructive text-sm">
          Could not save this material.
        </p>
      )}
      <Button type="submit" disabled={!isReady || addItem.isPending}>
        Add to project
      </Button>
    </form>
  );
}
