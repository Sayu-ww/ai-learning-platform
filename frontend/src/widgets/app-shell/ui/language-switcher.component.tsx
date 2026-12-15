import { useEffect } from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui';
import { useCurrentUserQuery, useUpdateProfileMutation } from '@units/auth';

type Language = 'en' | 'ru';

type LanguageSwitcherProps = {
  placement?: 'header' | 'sidebar';
};

export function LanguageSwitcher({ placement = 'header' }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const accountQuery = useCurrentUserQuery();
  const updateProfile = useUpdateProfileMutation();
  const profile = accountQuery.data?.profile;
  const language: Language = i18n.resolvedLanguage?.startsWith('ru') ? 'ru' : 'en';

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!profile?.language) return;
    void i18n.changeLanguage(profile.language);
    window.localStorage.setItem('language', profile.language);
  }, [i18n, profile?.language]);

  const handleChange = (nextLanguage: Language) => {
    if (!profile || nextLanguage === language) return;
    const previousLanguage = language;
    window.localStorage.setItem('language', nextLanguage);
    void i18n.changeLanguage(nextLanguage);
    updateProfile.mutate(
      { language: nextLanguage },
      {
        onError: () => {
          window.localStorage.setItem('language', previousLanguage);
          void i18n.changeLanguage(previousLanguage);
        },
      },
    );
  };

  return (
    <div className="text-muted-foreground">
      <span className="sr-only">{t('navigation.language')}</span>
      <Select
        value={language}
        onValueChange={(value) => handleChange(value as Language)}
        disabled={!profile || updateProfile.isPending}
      >
        <SelectTrigger
          aria-label={t('navigation.language')}
          title={t('navigation.language')}
          className={
            placement === 'sidebar'
              ? 'h-9 w-full border border-border px-3 shadow-none'
              : 'h-9 w-9 border border-border p-0 shadow-none sm:h-9 sm:w-max sm:px-2'
          }
        >
          <Languages aria-hidden="true" className="size-4 shrink-0" />
          <SelectValue className={placement === 'sidebar' ? '' : 'hidden sm:block'} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en">English</SelectItem>
          <SelectItem value="ru">Русский</SelectItem>
        </SelectContent>
      </Select>
      {updateProfile.isError && (
        <span className="sr-only">Could not save language preference.</span>
      )}
    </div>
  );
}
