import { useFilesQuery } from '@units/files';
import { useProjectCoursesQuery } from '@units/projects';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui';

interface Props {
  mode: 'file' | 'course';
  fileId: string;
  courseId: string;
  lessonId: string;
  onFileChange: (id: string) => void;
  onCourseChange: (id: string) => void;
  onLessonChange: (id: string) => void;
}

export function ProjectReferencePicker({
  mode,
  fileId,
  courseId,
  lessonId,
  onFileChange,
  onCourseChange,
  onLessonChange,
}: Props) {
  const filesQuery = useFilesQuery();
  const coursesQuery = useProjectCoursesQuery();
  const files = filesQuery.data ?? [];
  const courses = coursesQuery.data ?? [];
  const selectedCourse = courses.find((course) => course.id === courseId);

  if (mode === 'file') {
    return (
      <>
        <Select
          value={fileId || 'unselected'}
          onValueChange={(value) => onFileChange(value === 'unselected' ? '' : value)}
        >
          <SelectTrigger aria-label="Choose a file">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unselected">Choose a file</SelectItem>
            {files.map((file) => (
              <SelectItem key={file.id} value={file.id}>
                {file.filename}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filesQuery.isError && (
          <p role="alert" className="text-destructive text-xs">
            Could not load your files.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          value={courseId || 'unselected'}
          onValueChange={(value) => onCourseChange(value === 'unselected' ? '' : value)}
        >
          <SelectTrigger aria-label="Choose a course">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unselected">Choose a course</SelectItem>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={lessonId || 'unselected'}
          onValueChange={(value) => onLessonChange(value === 'unselected' ? '' : value)}
          disabled={!selectedCourse?.lessons.length}
        >
          <SelectTrigger aria-label="Choose a lesson">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unselected">Whole course</SelectItem>
            {selectedCourse?.lessons.map((lesson) => (
              <SelectItem key={lesson.id} value={lesson.id}>
                {lesson.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {coursesQuery.isError && (
        <p role="alert" className="text-destructive text-xs">
          Could not load courses.
        </p>
      )}
    </>
  );
}
