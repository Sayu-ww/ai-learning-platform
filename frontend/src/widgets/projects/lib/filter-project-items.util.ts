import type { ProjectItem, ProjectItemType } from '@units/projects';

export type ProjectItemFilter = ProjectItemType | 'all';

export function filterProjectItems(
  items: ProjectItem[],
  search: string,
  type: ProjectItemFilter = 'all',
) {
  const normalizedSearch = search.trim().toLowerCase();

  return items
    .filter((item) => type === 'all' || item.type === type)
    .filter((item) => {
      if (!normalizedSearch) return true;

      const searchableContent = [
        item.title,
        item.content,
        item.file?.filename,
        item.message?.content,
        ...(item.message?.attachments.map((file) => file?.filename) ?? []),
        item.course?.title,
        item.lesson?.title,
        item.room?.name,
        item.videoUrl,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableContent.includes(normalizedSearch);
    })
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));
}
