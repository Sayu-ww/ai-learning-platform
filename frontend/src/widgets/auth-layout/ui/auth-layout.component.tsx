import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ThemeToggle,
} from '@shared/ui';
import { BookOpen, Languages, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  children: ReactNode;
}

export default function AuthLayout({ children }: Props) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage?.startsWith('ru') ? 'ru' : 'en';

  const handleLanguageChange = (nextLanguage: 'en' | 'ru') => {
    window.localStorage.setItem('language', nextLanguage);
    document.documentElement.lang = nextLanguage;
    void i18n.changeLanguage(nextLanguage);
  };
  return (
    <main className="bg-background relative min-h-screen">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="bg-background absolute left-4 top-4 z-10 flex h-10 items-center gap-2 rounded-xl border sm:left-2 sm:top-2">
        <span className="sr-only">{t('navigation.language')}</span>
        <Select
          value={language}
          onValueChange={(value) => handleLanguageChange(value as 'en' | 'ru')}
        >
          <SelectTrigger
            aria-label={t('navigation.language')}
            className="h-9 w-max border-0 px-2 shadow-none"
          >
            <Languages aria-hidden="true" className="text-muted-foreground size-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="ru">Русский</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="bg-primary text-primary-foreground relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10" />
          <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-white/15">
              <BookOpen className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-bold">LearnTogether</span>
              <span className="text-primary-foreground/70 block text-xs">
                {t('navigation.tagline')}
              </span>
            </span>
          </div>

          <div className="relative max-w-xl py-16">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm">
              <Sparkles className="size-4" />
              {t('auth.eyebrow')}
            </span>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              {t('auth.heroTitle')}
            </h1>
            <p className="text-primary-foreground/75 mt-5 max-w-lg text-base leading-7">
              {t('auth.heroDescription')}
            </p>
          </div>

          <p className="text-primary-foreground/65 relative text-sm">{t('auth.heroFooter')}</p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-4 py-20 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
              <span className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-2xl">
                <BookOpen className="size-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">LearnTogether</span>
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
