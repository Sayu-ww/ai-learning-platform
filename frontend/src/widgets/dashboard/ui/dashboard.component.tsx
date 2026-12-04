import { ArrowRight, BookOpen, DoorOpen, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUserQuery } from '@units/auth';
import { useMyRoomsQuery } from '@units/rooms';
import { Card, CardContent } from '@shared/ui';

const shortcuts = [
  {
    to: '/rooms',
    titleKey: 'dashboard.roomsTitle',
    descriptionKey: 'dashboard.roomsDescription',
    icon: DoorOpen,
    actionKey: 'dashboard.roomsAction',
  },
  {
    to: '/courses',
    titleKey: 'dashboard.coursesTitle',
    descriptionKey: 'dashboard.coursesDescription',
    icon: BookOpen,
    actionKey: 'dashboard.coursesAction',
  },
  {
    to: '/profile',
    titleKey: 'dashboard.profileTitle',
    descriptionKey: 'dashboard.profileDescription',
    icon: UserRound,
    actionKey: 'dashboard.profileAction',
  },
];

export function Dashboard() {
  const { t } = useTranslation();
  const { data: account, isLoading } = useCurrentUserQuery();
  const { data: rooms } = useMyRoomsQuery();

  const displayName =
    account?.profile?.displayName || account?.user?.email?.split('@')[0] || 'there';

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="bg-primary text-primary-foreground shadow-primary/10 overflow-hidden rounded-3xl px-6 py-8 shadow-lg sm:px-10 sm:py-10">
        <p className="text-primary-foreground/75 text-sm font-medium">
          {t('dashboard.learningSpace')}
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {isLoading ? t('dashboard.welcomeBack') : t('dashboard.welcome', { name: displayName })}
        </h1>
        <p className="text-primary-foreground/75 mt-3 max-w-xl text-sm leading-6 sm:text-base">
          {t('dashboard.intro')}
        </p>
        <Link
          to="/rooms"
          className="bg-primary-foreground text-primary mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
        >
          {t('dashboard.findRoom')}
          <ArrowRight className="size-4" />
        </Link>
      </section>

      <section aria-labelledby="overview-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-primary text-sm font-medium">{t('dashboard.overview')}</p>
            <h2 id="overview-heading" className="mt-1 text-xl font-semibold tracking-tight">
              {t('dashboard.start')}
            </h2>
          </div>
          <span className="text-muted-foreground text-sm">
            {t('dashboard.roomCount', { count: rooms?.length ?? 0 })}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map(({ to, titleKey, descriptionKey, icon: Icon, actionKey }) => (
            <Link
              key={to}
              to={to}
              className="focus-visible:ring-ring group rounded-2xl outline-none focus-visible:ring-2"
            >
              <Card className="group-hover:border-primary/40 group-hover:bg-accent/40 h-full rounded-2xl transition-colors">
                <CardContent className="flex h-full flex-col p-5 sm:p-6">
                  <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-semibold">{t(titleKey)}</h3>
                  <p className="text-muted-foreground mt-2 flex-1 text-sm leading-6">
                    {t(descriptionKey)}
                  </p>
                  <span className="text-primary mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                    {t(actionKey)}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
