import type { LucideIcon } from 'lucide-react';
import { cn } from '@shared/lib';

export type IconMotion = 'turn' | 'nudge' | 'lift' | 'send' | 'search' | 'press' | 'toggle' | 'loading';

interface AnimatedIconProps {
  icon: LucideIcon;
  motion?: IconMotion;
  className?: string;
  size?: number;
}

export function AnimatedIcon({
  icon: Icon,
  motion = 'press',
  className,
  size = 16,
}: AnimatedIconProps) {
  return (
    <Icon
      aria-hidden="true"
      className={cn('animated-icon', `animated-icon--${motion}`, className)}
      size={size}
      focusable="false"
    />
  );
}