import type { ProgressHistoryEntry } from '@units/courses';

interface Props {
  history: ProgressHistoryEntry[];
}

export function CourseProgressHistory({ history }: Props) {
  if (!history.length) return null;

  return (
    <details className="text-muted-foreground text-xs">
      <summary className="cursor-pointer">Progress history ({history.length})</summary>
      <ul className="mt-2 max-h-24 space-y-2 overflow-y-auto border-l pl-3 pr-2">
        {history.map((entry) => (
          <li key={entry.id}>
            <p>
              {entry.previousStatus
                ? `${entry.previousStatus.replace('_', ' ')} → `
                : 'Started as '}
              {entry.status.replace('_', ' ')} · {entry.changedByName || 'Participant'} ·{' '}
              {entry.createdAt.slice(0, 10)}
            </p>
            {entry.feedback && <p className="mt-1 whitespace-pre-wrap">{entry.feedback}</p>}
          </li>
        ))}
      </ul>
    </details>
  );
}
