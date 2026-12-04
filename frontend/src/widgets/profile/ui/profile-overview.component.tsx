import { useState } from 'react';
import { CalendarDays, Mail, Pencil, ShieldCheck, UserRound, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrentUserQuery } from '@units/auth';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { ProfileEditForm } from './profile-edit-form.component';
import { GuestAccountLinkForm } from './guest-account-link-form.component';

export function ProfileOverview() {
  const { t, i18n } = useTranslation();
  const { data: account, isLoading } = useCurrentUserQuery();
  const [isEditing, setIsEditing] = useState(false);

  const name = account?.profile?.displayName || account?.user?.email?.split('@')[0] || t('profile.learner');

  return (
    <div className="space-y-8">
      <header>
        <p className="text-primary text-sm font-medium">{t('profile.eyebrow')}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{t('profile.title')}</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          {t('profile.description')}
        </p>
      </header>

      <Card className="max-w-3xl rounded-3xl">
        <CardHeader className="flex-row items-center justify-between gap-4 border-b p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <span className="bg-accent text-accent-foreground grid size-14 shrink-0 place-items-center rounded-2xl">
              {account?.profile?.avatarUrl ? (
                <img
                  src={account.profile.avatarUrl}
                  alt=""
                  className="size-14 rounded-2xl object-cover"
                />
              ) : (
                <UserRound className="size-6" />
              )}
            </span>
            <div className="min-w-0">
              <CardTitle className="truncate text-xl">
                {isLoading ? t('profile.loading') : name}
              </CardTitle>
              <p className="text-muted-foreground mt-1 text-sm">
                {account?.user?.isGuest ? t('profile.guestSession') : t(`organizations.${account?.user?.role || 'student'}`)}
              </p>
            </div>
          </div>
          {!isLoading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditing((editing) => !editing)}
            >
              {isEditing ? <X className="mr-2 size-4" /> : <Pencil className="mr-2 size-4" />}
              {isEditing ? t('common.cancel') : t('profile.edit')}
            </Button>
          )}
        </CardHeader>
        {isEditing && account?.profile ? (
          <ProfileEditForm
            profile={account.profile}
            email={account.user.isGuest ? '' : account.user.email}
            onSuccess={() => setIsEditing(false)}
          />
        ) : (
          <CardContent className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div className="flex min-w-0 items-start gap-3">
              <Mail className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  {t('auth.email')}
                </p>
                <p className="mt-1 truncate text-sm font-medium">
                  {account?.user?.isGuest ? t('profile.guestSession') : account?.user?.email || t('profile.notAvailable')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  {t('profile.accountType')}
                </p>
                <p className="mt-1 text-sm font-medium capitalize">
                  {t(`organizations.${account?.user?.role || 'student'}`)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:col-span-2">
              <CalendarDays className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  {t('profile.memberSince')}
                </p>
                <p className="mt-1 text-sm font-medium">
                  {account?.user?.createdAt
                    ? new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(
                        new Date(account.user.createdAt),
                      )
                    : t('profile.notAvailable')}
                </p>
              </div>
            </div>
            {account?.profile?.bio && (
              <p className="text-muted-foreground text-sm leading-6 sm:col-span-2">
                {account.profile.bio}
              </p>
            )}
          </CardContent>
        )}
      </Card>
      {account?.user?.isGuest && <GuestAccountLinkForm />}
    </div>
  );
}
