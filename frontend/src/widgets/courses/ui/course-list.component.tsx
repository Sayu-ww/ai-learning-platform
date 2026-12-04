import { BookOpen, CheckCircle2, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Course } from '@units/courses';

interface Props {
  courses: Course[];
  selectedId: string | undefined;
  onSelect: (courseId: string) => void;
  onCreate?: () => void;
}

export function CourseList({ courses, selectedId, onSelect, onCreate }: Props) {
  const { t } = useTranslation();
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {onCreate && (
        <button
          type="button"
          onClick={onCreate}
          className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 w-64 shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <Plus className="size-5" />
          </span>
          <span className="font-semibold">{t('courseEditor.createTileTitle')}</span>
          <span className="text-muted-foreground text-sm">{t('courseEditor.createTileDescription')}</span>
        </button>
      )}
      {courses.map((course) => (
        <button
          key={course.id}
          type="button"
          aria-pressed={selectedId === course.id}
          onClick={() => onSelect(course.id)}
          className={`bg-card hover:border-primary/40 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 w-64 shrink-0 flex-col items-start gap-3 rounded-2xl border p-5 text-left outline-none transition-colors focus-visible:ring-2 ${
            selectedId === course.id ? 'border-primary/50 bg-accent/30' : 'border-border'
          }`}
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <BookOpen className="size-5" />
          </span>
          <span className="line-clamp-2 font-semibold">{course.title}</span>
          <span className="text-muted-foreground mt-auto flex items-center gap-1 text-xs">
            {course.isPublished ? (
              <>
                <CheckCircle2 className="size-3" />
                {t('courseEditor.published')}
              </>
            ) : (
              t('courseEditor.draft')
            )}
          </span>
        </button>
      ))}
      {!onCreate && !courses.length && (
        <p className="text-muted-foreground shrink-0 rounded-2xl border border-dashed p-6 text-sm">
          {t('courseEditor.empty')}
        </p>
      )}
    </div>
  );
}
