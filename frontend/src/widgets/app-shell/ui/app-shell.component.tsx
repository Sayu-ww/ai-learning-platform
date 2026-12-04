import { useState } from 'react';
import { LogOut, Menu, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { useAuthStore, useLogout } from '@units/auth';
import { WorkspaceSwitcher } from '@units/organizations';
import { Button, Sheet, SheetContent, SheetTitle, SheetTrigger, ThemeToggle } from '@shared/ui';
import { LanguageSwitcher } from './language-switcher.component';
import { Brand, NavigationLinks } from './workspace-navigation.component';

export default function AppShell() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bg-background min-h-screen lg:flex">
      <aside className="bg-card sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r px-5 py-6 lg:flex">
        <Brand />
        <p className="text-muted-foreground mb-3 mt-10 px-3 text-xs font-semibold uppercase tracking-wider">
          {t('navigation.workspace')}
        </p>
        <NavigationLinks />

        <div className="bg-muted/50 mt-auto rounded-2xl border p-4">
          <p className="text-sm font-semibold">{t('navigation.makeTimeToLearn')}</p>
          <p className="text-muted-foreground mt-1 text-xs leading-5">{t('navigation.pickRoom')}</p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="bg-background/90 sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-xl lg:hidden"
                  aria-label={t('navigation.openNavigation')}
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle className="mb-8 pr-10">
                  <Brand />
                </SheetTitle>
                <NavigationLinks onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="lg:hidden">
              <Brand />
            </div>
            <WorkspaceSwitcher />
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
            <Link
              to="/profile"
              className="hover:bg-muted hidden items-center gap-2 rounded-xl px-2 py-1.5 text-sm sm:flex"
            >
              <span className="bg-accent text-accent-foreground grid size-8 place-items-center rounded-full">
                <UserRound className="size-4" />
              </span>
              <span className="text-muted-foreground max-w-40 truncate">
                {user?.isGuest ? t('navigation.guestLearner') : user?.email}
              </span>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t('navigation.signOut')}
              title={t('navigation.signOut')}
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
              className="text-muted-foreground rounded-xl"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
