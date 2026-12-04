import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useGuestEntry } from '@units/auth';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@shared/ui';

export function GuestEntryForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const guestEntry = useGuestEntry();
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    guestEntry.mutate(
      { code: code.trim(), displayName: displayName.trim() },
      { onSuccess: () => navigate('/dashboard') },
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{t('auth.guestTitle')}</CardTitle>
        <CardDescription>{t('auth.guestDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="guest-code">{t('organizations.codeLabel')}</Label>
            <Input
              id="guest-code"
              autoComplete="off"
              required
              maxLength={100}
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="guest-name">{t('auth.displayName')}</Label>
            <Input
              id="guest-name"
              required
              minLength={2}
              maxLength={100}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>
          {guestEntry.isError && (
            <p role="alert" className="text-destructive text-sm">
              {t('auth.guestJoinError')}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={guestEntry.isPending}>
            {guestEntry.isPending ? t('organizations.joining') : t('auth.joinAsGuest')}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t">
        <p className="text-muted-foreground text-sm">
          {t('auth.haveAccount')}{' '}
          <Link className="text-primary font-semibold hover:underline" to="/login">
            {t('auth.signIn')}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
