import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { useCourseProgressQuery, type CourseRole } from '@units/courses';
import { CourseProgressRow } from './course-progress-row.component';

interface Props {
  courseId: string;
  role: CourseRole;
}

export function CourseProgressReview({ courseId, role }: Props) {
  const { t } = useTranslation();
  const canReview = role !== 'student';
  const query = useCourseProgressQuery(courseId, canReview);
  if (!canReview) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('courseEditor.participantProgress')}</CardTitle>
      </CardHeader>
      <CardContent>
        {query.isLoading && <p className="text-muted-foreground text-sm">{t('courseEditor.loadingProgress')}</p>}
        {query.isError && (
          <p role="alert" className="text-destructive text-sm">
            {t('courseEditor.progressError')}
          </p>
        )}
        {!query.isLoading && !query.isError && query.data?.length === 0 && (
          <p className="text-muted-foreground text-sm">{t('courseEditor.noProgress')}</p>
        )}
        {query.data?.map((entry) => (
          <CourseProgressRow key={entry.id} courseId={courseId} entry={entry} />
        ))}
      </CardContent>
    </Card>
  );
}
