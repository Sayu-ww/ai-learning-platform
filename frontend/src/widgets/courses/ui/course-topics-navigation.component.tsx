import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/ui';
import type { CourseTopic } from '@units/courses';

interface Props {
  topics: CourseTopic[];
  selectedTopicId: string | undefined;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (topicId: string) => void;
}

export function CourseTopicsNavigation({
  topics,
  selectedTopicId,
  search,
  onSearchChange,
  onSelect,
}: Props) {
  const { t } = useTranslation();
  return (
    <>
      <div className="relative max-w-xl">
        <label htmlFor="topic-search" className="sr-only">
          {t('courseEditor.searchLabel')}
        </label>
        <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          id="topic-search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t('courseEditor.searchPlaceholder')}
          className="pl-10"
        />
      </div>
      <div role="group" aria-label={t('courseEditor.topics')} className="flex gap-2 overflow-x-auto pb-2">
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            aria-pressed={selectedTopicId === topic.id}
            onClick={() => onSelect(topic.id)}
            className={`focus-visible:ring-ring shrink-0 rounded-xl border px-4 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 ${
              selectedTopicId === topic.id
                ? 'border-primary/50 bg-accent/30'
                : 'border-border bg-card hover:border-primary/40 hover:bg-accent/30'
            }`}
          >
            <span className="block max-w-64 truncate">{topic.title}</span>
          </button>
        ))}
      </div>
      {!topics.length && search.trim() && (
        <p role="status" className="text-muted-foreground text-sm">
          {t('courseEditor.noTopicResults')}
        </p>
      )}
    </>
  );
}
