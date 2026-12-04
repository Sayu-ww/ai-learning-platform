import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCourseActions, useCourseQuery } from '@units/courses';
import { CourseTopicCreateForm } from './course-topic-create-form.component';
import { CourseTopicSection } from './course-topic-section.component';
import { CourseDetailHeader } from './course-detail-header.component';
import { CourseProgressReview } from './course-progress-review.component';
import { CourseTopicsNavigation } from './course-topics-navigation.component';

interface Props {
  courseId: string;
  onDeleted: (courseId: string) => void;
}

export function CourseDetail({ courseId, onDeleted }: Props) {
  const { t } = useTranslation();
  const [selectedTopicId, setSelectedTopicId] = useState<string>();
  const [topicSearch, setTopicSearch] = useState('');
  const query = useCourseQuery(courseId);
  const actions = useCourseActions(courseId);
  if (query.isLoading) return <p className="text-muted-foreground">{t('courseEditor.loading')}</p>;
  if (query.isError || !query.data) {
    return (
      <p role="alert" className="text-destructive text-sm">
        {t('courseEditor.loadError')}
      </p>
    );
  }

  const course = query.data;
  const canManage = course.role !== 'student';
  const isShowingLegacyMaterials = course.topics.length === 0 && course.lessons.length > 0;
  const topics = isShowingLegacyMaterials
    ? [
        {
          id: `legacy-${course.id}`,
          courseId: course.id,
          title: t('courseEditor.existingMaterials'),
          order: 0,
          archivedAt: null,
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
          documents: course.lessons,
        },
      ]
    : course.topics;
  const normalizedTopicSearch = topicSearch.trim().toLowerCase();
  const filteredTopics = topics.filter((topic) => {
    const topicContent = topic.documents
      .map((document) => `${document.title} ${document.description ?? ''}`)
      .join(' ');
    return `${topic.title} ${topicContent}`.toLowerCase().includes(normalizedTopicSearch);
  });
  const selectedTopic =
    filteredTopics.find((topic) => topic.id === selectedTopicId) ?? filteredTopics[0];

  return (
    <div className="space-y-5">
      <CourseDetailHeader
        title={course.title}
        description={course.description}
        isPublished={course.isPublished}
        sequential={course.sequential}
        canManage={canManage}
        isUpdating={actions.update.isPending}
        isDeleting={actions.deleteCourse.isPending}
        hasUpdateError={actions.update.isError}
        hasDeleteError={actions.deleteCourse.isError}
        onToggleSequence={() => actions.update.mutate({ sequential: !course.sequential })}
        onTogglePublished={() => actions.update.mutate({ isPublished: !course.isPublished })}
        onDelete={() =>
          actions.deleteCourse.mutate(undefined, { onSuccess: () => onDeleted(course.id) })
        }
      />

      <section className="space-y-5">
        <h3 className="text-lg font-semibold">{t('courseEditor.topicsAndMaterials')}</h3>
        {isShowingLegacyMaterials && (
          <p role="status" className="text-muted-foreground text-sm">
            {t('courseEditor.legacyMaterialsNotice')}
          </p>
        )}
        <CourseTopicsNavigation
          topics={filteredTopics}
          selectedTopicId={selectedTopic?.id}
          search={topicSearch}
          onSearchChange={setTopicSearch}
          onSelect={setSelectedTopicId}
        />
        {canManage && <CourseTopicCreateForm courseId={course.id} />}
        {selectedTopic && (
          <CourseTopicSection
            key={selectedTopic.id}
            courseId={course.id}
            topic={selectedTopic}
            role={isShowingLegacyMaterials ? 'student' : course.role}
          />
        )}
      </section>
      <CourseProgressReview courseId={course.id} role={course.role} />
    </div>
  );
}
