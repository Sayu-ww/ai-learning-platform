import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLinkGuestAccount } from '@units/auth';
import { Button, Input, Label } from '@shared/ui';

export function GuestAccountLinkForm() {
  const { t } = useTranslation();
  const linkAccount = useLinkGuestAccount();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    linkAccount.mutate(
      { email: email.trim(), password },
      {
        onSuccess: () => {
          setEmail('');
          setPassword('');
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border p-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="font-semibold">{t('profile.keepGuestIdentity')}</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {t('profile.keepGuestDescription')}
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="guest-account-email">{t('auth.email')}</Label>
        <Input
          id="guest-account-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="guest-account-password">{t('auth.password')}</Label>
        <Input
          id="guest-account-password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {linkAccount.isError && (
        <p role="alert" className="text-destructive text-sm sm:col-span-2">
          {t('profile.linkError')}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={linkAccount.isPending}>
          {linkAccount.isPending ? t('profile.linking') : t('profile.linkAccount')}
        </Button>
      </div>
    </form>
  );
}
