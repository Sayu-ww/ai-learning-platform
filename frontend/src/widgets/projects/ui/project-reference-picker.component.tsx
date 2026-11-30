import { useFilesQuery } from '@units/files';
import { useProjectCoursesQuery } from '@units/projects';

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
        <select
          aria-label="Choose a file"
          value={fileId}
          onChange={(event) => onFileChange(event.target.value)}
          className="bg-background h-10 w-full rounded-lg border px-3 text-sm"
        >
          <option value="">Choose from My Files</option>
          {files.map((file) => (
            <option key={file.id} value={file.id}>
              {file.filename}
            </option>
          ))}
        </select>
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
        <select
          aria-label="Choose a course"
          value={courseId}
          onChange={(event) => onCourseChange(event.target.value)}
          className="bg-background h-10 rounded-lg border px-3 text-sm"
        >
          <option value="">Choose a course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Choose a lesson"
          value={lessonId}
          onChange={(event) => onLessonChange(event.target.value)}
          disabled={!selectedCourse?.lessons.length}
          className="bg-background h-10 rounded-lg border px-3 text-sm disabled:opacity-50"
        >
          <option value="">Whole course</option>
          {selectedCourse?.lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </select>
      </div>
      {coursesQuery.isError && (
        <p role="alert" className="text-destructive text-xs">
          Could not load courses.
        </p>
      )}
    </>
  );
}
