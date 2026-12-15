import { Moon, Sun } from 'lucide-react';
import { Button } from '@shared/ui/button.component';
import { useTheme } from '@shared/service/theme';
import { AnimatedIcon } from './animated-icon.component';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      onClick={toggleTheme}
      className="text-muted-foreground shrink-0 rounded-lg"
    >
      <AnimatedIcon icon={isDark ? Sun : Moon} motion="turn" />
    </Button>
  );
}
