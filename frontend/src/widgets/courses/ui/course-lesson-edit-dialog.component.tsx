import { useState, type FormEvent } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
} from '@shared/ui';
import { useCourseActions, type Lesson } from '@units/courses';
import { CourseMarkdownEditor } from './course-markdown-editor.component';

interface Props {
  courseId: string;
  lesson: Lesson;
}

export function CourseLessonEditDialog({ courseId, lesson }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(lesson.title);
  const [content, setContent] = useState(lesson.content ?? '');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const actions = useCourseActions(courseId);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isUploadingImage) return;
    setOpen(nextOpen);
    if (nextOpen) {
      setTitle(lesson.title);
      setContent(lesson.content ?? '');
    } else {
      setTitle(lesson.title);
      setContent(lesson.content ?? '');
      actions.updateLesson.reset();
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploadingImage) return;
    actions.updateLesson.mutate(
      { lessonId: lesson.id, input: { title: title.trim(), content } },
      { onSuccess: () => handleOpenChange(false) },
    );
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        Edit Markdown
      </Button>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Markdown document</DialogTitle>
            <DialogDescription>
              Changes are visible to learners who can access this topic.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Document title"
              maxLength={255}
              required
            />
            <CourseMarkdownEditor
              courseId={courseId}
              topicId={lesson.topicId}
              value={content}
              onChange={setContent}
              onUploadingChange={setIsUploadingImage}
            />
            {actions.updateLesson.isError && (
              <p role="alert" className="text-destructive text-sm">
                Could not save this document.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isUploadingImage}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  !title.trim() ||
                  !content.trim() ||
                  actions.updateLesson.isPending ||
                  isUploadingImage
                }
              >
                {actions.updateLesson.isPending ? 'Saving…' : 'Save document'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
