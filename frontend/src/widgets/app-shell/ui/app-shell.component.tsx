import { useState } from 'react';
import { LogOut, Menu, UserRound, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { useAuthStore, useLogout } from '@units/auth';
import { WorkspaceSwitcher } from '@units/organizations';
import {
  AnimatedIcon,
  Button,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  ThemeToggle,
} from '@shared/ui';
import { LanguageSwitcher } from './language-switcher.component';
import { Brand, NavigationLinks } from './workspace-navigation.component';

export default function AppShell() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bg-background min-h-screen lg:flex">
      <aside className="bg-card sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r px-3 py-5 lg:flex">
        <Brand />
        <div className="min-h-0 flex-1 overflow-y-auto py-6">
          <NavigationLinks />
        </div>
        <SidebarPreferences />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="bg-background/90 sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-xl lg:hidden"
                  aria-label={t('navigation.openNavigation')}
                >
                  {menuOpen ? (
                    <AnimatedIcon icon={X} motion="turn" size={20} />
                  ) : (
                    <AnimatedIcon icon={Menu} motion="toggle" size={20} />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="gap-0">
                <SheetTitle className="mb-8 pr-10">
                  <Brand />
                </SheetTitle>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <NavigationLinks onNavigate={() => setMenuOpen(false)} />
                </div>
                <div className="mt-4">
                  <SidebarPreferences />
                </div>
              </SheetContent>
            </Sheet>
            <div className="min-w-0 lg:hidden">
              <Brand />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0 sm:gap-3">
            <ThemeToggle />
            <Link
              to="/profile"
              aria-label={t('navigation.profile')}
              title={user?.isGuest ? t('navigation.guestLearner') : user?.email ?? t('navigation.profile')}
              className="hover:bg-muted grid size-10 place-items-center rounded-xl"
            >
              <span className="bg-accent text-accent-foreground grid size-8 place-items-center rounded-full">
                <AnimatedIcon icon={UserRound} motion="lift" />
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
              <AnimatedIcon icon={LogOut} motion="nudge" />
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

function SidebarPreferences() {
  return (
    <div className="grid gap-3 border-t pt-4">
      <WorkspaceSwitcher />
      <LanguageSwitcher placement="sidebar" />
    </div>
  );
}
