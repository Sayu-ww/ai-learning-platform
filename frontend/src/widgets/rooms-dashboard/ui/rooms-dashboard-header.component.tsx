import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/ui';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
}

export function RoomsDashboardHeader({ search, onSearchChange }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <header>
        <p className="text-primary text-sm font-medium">{t('roomsPage.eyebrow')}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{t('roomsPage.title')}</h1>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
          {t('roomsPage.description')}
        </p>
      </header>
      <div className="relative max-w-xl">
        <label htmlFor="room-search" className="sr-only">
          {t('roomsPage.searchLabel')}
        </label>
        <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          id="room-search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t('roomsPage.searchPlaceholder')}
          className="pl-10"
        />
      </div>
    </>
  );
}
