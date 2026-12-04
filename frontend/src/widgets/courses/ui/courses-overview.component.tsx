import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Input } from '@shared/ui';
import { useCoursesQuery } from '@units/courses';
import { useActiveLearningSpace } from '@units/organizations';
import { CourseCreateForm } from './course-create-form.component';
import { CourseDetail } from './course-detail.component';
import { CourseList } from './course-list.component';

export function CoursesOverview() {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string>();
  const [deletedCourseIds, setDeletedCourseIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const spacesQuery = useActiveLearningSpace();
  const coursesQuery = useCoursesQuery();
  const activeSpace = spacesQuery.activeSpace;
  const branchId = activeSpace?.type === 'organization' ? activeSpace.branch?.id : undefined;
  const coursesInSpace =
    coursesQuery.data?.filter((course) =>
      activeSpace?.type === 'organization'
        ? course.branchId === branchId
        : course.branchId === null,
    ) ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const visibleCourses = coursesInSpace.filter(
    (course) =>
      !deletedCourseIds.includes(course.id) &&
      `${course.title} ${course.description ?? ''}`.toLowerCase().includes(normalizedSearch),
  );
  const selectedCourseId =
    visibleCourses.find((course) => course.id === selectedId)?.id ?? visibleCourses[0]?.id;
  const canCreate =
    activeSpace?.type === 'personal' ||
    (activeSpace?.type === 'organization' &&
      (activeSpace.role === 'admin' || activeSpace.role === 'teacher'));
  const pageTitle =
    activeSpace?.type === 'organization'
      ? t('courseOverview.topics')
      : t('courseOverview.materials');

  return (
    <div className="space-y-8">
      <header>
        <p className="text-primary text-sm font-medium">{t('courseOverview.eyebrow')}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{pageTitle}</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          {t('courseOverview.description')}
        </p>
      </header>

      {(spacesQuery.isError || coursesQuery.isError) && (
        <p role="alert" className="text-destructive text-sm">
          {t('courseOverview.loadError')}
        </p>
      )}
      {(spacesQuery.isLoading || coursesQuery.isLoading) && (
        <p role="status" className="text-muted-foreground text-sm">
          {t('courseOverview.loading')}
        </p>
      )}
      {!spacesQuery.isLoading && !spacesQuery.isError && (
        <div className="space-y-6">
          <div className="relative max-w-xl">
            <label htmlFor="course-search" className="sr-only">
              {t('courseOverview.searchLabel')}
            </label>
            <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
            <Input
              id="course-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('courseOverview.searchPlaceholder')}
              className="pl-10"
            />
          </div>
          <CourseList
            courses={visibleCourses}
            selectedId={selectedCourseId}
            onSelect={setSelectedId}
            onCreate={canCreate ? () => setIsCreateOpen(true) : undefined}
          />
          <main>
            {selectedCourseId ? (
              <CourseDetail
                courseId={selectedCourseId}
                onDeleted={(courseId) => setDeletedCourseIds((current) => [...current, courseId])}
              />
            ) : (
              <p className="text-muted-foreground rounded-2xl border border-dashed p-8 text-sm">
                {search.trim() ? t('courseOverview.noResults') : t('courseOverview.empty')}
              </p>
            )}
          </main>
          {canCreate && (
            <CourseCreateForm
              open={isCreateOpen}
              onOpenChange={setIsCreateOpen}
              branchId={branchId}
              onCreated={setSelectedId}
            />
          )}
        </div>
      )}
    </div>
  );
}
