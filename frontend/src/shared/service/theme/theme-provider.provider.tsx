import { useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext, type Theme } from './theme.context';

const darkThemeVariables = {
  '--background': '220 10% 9%',
  '--foreground': '220 18% 95%',
  '--card': '220 9% 12%',
  '--card-foreground': '220 18% 95%',
  '--popover': '220 9% 12%',
  '--popover-foreground': '220 18% 95%',
  '--primary': '220 90% 72%',
  '--primary-foreground': '222 30% 12%',
  '--secondary': '220 8% 19%',
  '--secondary-foreground': '220 18% 94%',
  '--muted': '220 8% 19%',
  '--muted-foreground': '220 9% 70%',
  '--accent': '220 30% 22%',
  '--accent-foreground': '220 100% 85%',
  '--destructive': '0 58% 42%',
  '--destructive-foreground': '0 0% 98%',
  '--border': '220 8% 24%',
  '--input': '220 8% 27%',
  '--ring': '220 90% 72%',
  '--success': '151 48% 55%',
  '--warning': '38 88% 58%',
  '--live': '4 72% 62%',
};

function getInitialTheme(): Theme {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    for (const [property, value] of Object.entries(darkThemeVariables)) {
      if (theme === 'dark') {
        document.documentElement.style.setProperty(property, value);
      } else {
        document.documentElement.style.removeProperty(property);
      }
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark')),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
