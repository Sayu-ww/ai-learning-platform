import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useRegister } from '@units/auth';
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

export function RegisterForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const register = useRegister();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    register.mutate({ email, password, displayName }, { onSuccess: () => navigate('/dashboard') });
  };

  const responseMessage = isAxiosError(register.error)
    ? register.error.response?.data?.message
    : undefined;
  const errorMessage = Array.isArray(responseMessage)
    ? responseMessage.join(' ')
    : typeof responseMessage === 'string' && responseMessage.length > 0
      ? responseMessage
      : isAxiosError(register.error) && !register.error.response
        ? t('auth.registrationConnectionFailed')
        : t('auth.registrationFailed');

  return (
    <Card className="border-border/70">
      <CardHeader className="space-y-2 pb-5">
        <CardTitle className="text-2xl font-semibold tracking-tight">{t('auth.createAccount')}</CardTitle>
        <CardDescription>{t('auth.registerDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">{t('auth.yourName')}</Label>
            <Input
              id="displayName"
              name="displayName"
              type="text"
              placeholder={t('auth.namePlaceholder')}
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t('auth.emailAddress')}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t('auth.password')}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder={t('auth.passwordMinLength')}
              autoComplete="new-password"
              minLength={6}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {register.isError && (
            <div
              role="alert"
              className="border-destructive/20 bg-destructive/10 rounded-xl border p-3"
            >
              <p className="text-destructive text-sm">{errorMessage}</p>
            </div>
          )}

          <Button type="submit" disabled={register.isPending} className="w-full rounded-xl">
            {register.isPending ? t('auth.creatingAccount') : t('auth.createAccount')}
            {!register.isPending && <ArrowRight className="ml-2 size-4" />}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t px-6 py-5">
        <p className="text-muted-foreground text-sm">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            {t('auth.signIn')}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
