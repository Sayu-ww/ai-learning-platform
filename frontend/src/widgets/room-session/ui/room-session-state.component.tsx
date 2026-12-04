import { Card, CardContent } from '@shared/ui';
import { cn } from '@shared/lib';

interface Props {
  message: string;
  tone?: 'muted' | 'destructive';
}

export function RoomSessionState({ message, tone = 'muted' }: Props) {
  return (
    <Card>
      <CardContent
        className={cn(
          'p-6 text-sm',
          tone === 'destructive' ? 'text-destructive' : 'text-muted-foreground',
        )}
      >
        {message}
      </CardContent>
    </Card>
  );
}
