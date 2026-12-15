import {
  ArrowRight,
  BookOpen,
  DoorOpen,
  FolderKanban,
  MailOpen,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUserQuery } from '@units/auth';
import { useCoursesQuery } from '@units/courses';
import { useActiveLearningSpace } from '@units/organizations';
import { useProjectsQuery } from '@units/projects';
import { useMyRoomsQuery, useRoomInvitesQuery } from '@units/rooms';
import { PageHeader } from '@shared/ui';

type OverviewMetric = {
  to: string;
  title: string;
  value: string;
  Icon: LucideIcon;
};

export function Dashboard() {
  const { t, i18n } = useTranslation();
  const { data: account, isLoading } = useCurrentUserQuery();
  const spaceQuery = useActiveLearningSpace();
  const roomsQuery = useMyRoomsQuery();
  const invitesQuery = useRoomInvitesQuery();
  const coursesQuery = useCoursesQuery();
  const projectsQuery = useProjectsQuery();
  const activeSpace = spaceQuery.activeSpace;
  const isOrganizationSpace = activeSpace?.type === 'organization';
  const activeBranchId = isOrganizationSpace ? activeSpace.branch?.id : undefined;
  const belongsToActiveSpace = (branchId?: string | null) =>
    isOrganizationSpace ? Boolean(activeBranchId && branchId === activeBranchId) : !branchId;
  const rooms = (roomsQuery.data ?? []).filter((room) => belongsToActiveSpace(room.branchId));
  const invites = (invitesQuery.data ?? []).filter((invite) =>
    belongsToActiveSpace(invite.room.branchId),
  );
  const courses = (coursesQuery.data ?? []).filter((course) =>
    belongsToActiveSpace(course.branchId),
  );
  const projects = (projectsQuery.data ?? [])
    .slice()
    .sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
  const recentRooms = rooms.slice(0, 3);
  const recentProjects = projects.slice(0, 3);
  const formatCount = (loading: boolean, hasError: boolean, count: number) =>
    loading || hasError ? '—' : new Intl.NumberFormat(i18n.language).format(count);

  const displayName =
    account?.profile?.displayName || account?.user?.email?.split('@')[0] || 'there';
  const metrics: OverviewMetric[] = [
    {
      to: '/rooms',
      title: t('dashboard.roomsTitle'),
      value: formatCount(
        spaceQuery.isLoading || roomsQuery.isLoading,
        spaceQuery.isError || roomsQuery.isError,
        rooms.length,
      ),
      Icon: DoorOpen,
    },
    {
      to: '/courses',
      title: t('dashboard.coursesTitle'),
      value: formatCount(
        spaceQuery.isLoading || coursesQuery.isLoading,
        spaceQuery.isError || coursesQuery.isError,
        courses.length,
      ),
      Icon: BookOpen,
    },
    {
      to: '/projects',
      title: t('dashboard.projectsTitle'),
      value: formatCount(projectsQuery.isLoading, projectsQuery.isError, projects.length),
      Icon: FolderKanban,
    },
    {
      to: '/rooms',
      title: t('dashboard.invitesTitle'),
      value: formatCount(
        spaceQuery.isLoading || invitesQuery.isLoading,
        spaceQuery.isError || invitesQuery.isError,
        invites.length,
      ),
      Icon: MailOpen,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('dashboard.learningSpace')}
        title={
          isLoading ? t('dashboard.welcomeBack') : t('dashboard.welcome', { name: displayName })
        }
        description={t('dashboard.intro')}
      />

      <section
        aria-label={t('dashboard.overview')}
        className="grid grid-cols-2 gap-5 border-y py-5 xl:grid-cols-4"
      >
        {metrics.map(({ to, title, value, Icon }) => (
          <Link
            key={title}
            to={to}
            className="hover:bg-muted/60 focus-visible:ring-ring group flex min-w-0 items-center gap-3 rounded-lg p-1 outline-none transition-colors focus-visible:ring-2"
          >
            <span className="bg-accent text-accent-foreground grid size-10 shrink-0 place-items-center rounded-lg">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="text-muted-foreground block truncate text-sm">{title}</span>
              <span className="mt-1 block text-2xl font-semibold leading-none">{value}</span>
            </span>
          </Link>
        ))}
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section aria-labelledby="overview-rooms-heading" className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="overview-rooms-heading" className="text-lg font-semibold">
              {t('dashboard.recentRooms')}
            </h2>
            <Link
              to="/rooms"
              className="text-primary inline-flex shrink-0 items-center gap-2 text-sm font-medium"
            >
              {t('dashboard.viewAll')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {spaceQuery.isLoading || roomsQuery.isLoading ? (
            <p role="status" className="text-muted-foreground py-4 text-sm">
              {t('dashboard.loadingRooms')}
            </p>
          ) : spaceQuery.isError || roomsQuery.isError ? (
            <p role="alert" className="text-destructive py-4 text-sm">
              {t('dashboard.roomsLoadError')}
            </p>
          ) : recentRooms.length ? (
            <div className="divide-y border-y">
              {recentRooms.map((room) => (
                <Link
                  key={room.id}
                  to={`/rooms/${room.id}`}
                  className="hover:bg-muted/60 focus-visible:ring-ring group flex min-h-16 items-center gap-3 px-3 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                >
                  <span className="bg-accent text-accent-foreground grid size-9 shrink-0 place-items-center rounded-lg">
                    <DoorOpen aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{room.name}</span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {room.description || t('dashboard.roomFallback')}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
              {t('dashboard.roomsEmpty')}
            </p>
          )}
        </section>

        <section aria-labelledby="overview-projects-heading" className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="overview-projects-heading" className="text-lg font-semibold">
              {t('dashboard.recentProjects')}
            </h2>
            <Link
              to="/projects"
              className="text-primary inline-flex shrink-0 items-center gap-2 text-sm font-medium"
            >
              {t('dashboard.viewAll')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {projectsQuery.isLoading ? (
            <p role="status" className="text-muted-foreground py-4 text-sm">
              {t('dashboard.loadingProjects')}
            </p>
          ) : projectsQuery.isError ? (
            <p role="alert" className="text-destructive py-4 text-sm">
              {t('dashboard.projectsLoadError')}
            </p>
          ) : recentProjects.length ? (
            <div className="divide-y border-y">
              {recentProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${encodeURIComponent(project.id)}`}
                  className="hover:bg-muted/60 focus-visible:ring-ring group flex min-h-16 items-center gap-3 px-3 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                >
                  <span className="bg-accent text-accent-foreground grid size-9 shrink-0 place-items-center rounded-lg">
                    <FolderKanban aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{project.name}</span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {project.description ||
                        t('dashboard.updatedAt', {
                          date: new Intl.DateTimeFormat(i18n.language, {
                            month: 'short',
                            day: 'numeric',
                          }).format(new Date(project.updatedAt)),
                        })}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
              {t('dashboard.projectsEmpty')}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
