import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useLogin } from '@units/auth';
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

export function LoginForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    login.mutate({ email, password }, { onSuccess: () => navigate('/dashboard') });
  };

  return (
    <Card className="border-border/70 shadow-foreground/5 shadow-xl">
      <CardHeader className="space-y-2 pb-5">
        <CardTitle className="text-2xl font-semibold tracking-tight">{t('auth.welcomeBack')}</CardTitle>
        <CardDescription>{t('auth.loginDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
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
              placeholder={t('auth.passwordPlaceholder')}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {login.isError && (
            <div
              role="alert"
              className="border-destructive/20 bg-destructive/10 rounded-xl border p-3"
            >
              <p className="text-destructive text-sm">{t('auth.invalidCredentials')}</p>
            </div>
          )}

          <Button type="submit" disabled={login.isPending} className="w-full rounded-xl">
            {login.isPending ? t('auth.signingIn') : t('auth.signIn')}
            {!login.isPending && <ArrowRight className="ml-2 size-4" />}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t px-6 py-5">
        <div className="text-muted-foreground flex flex-col items-center gap-2 text-sm">
          <p>
            {t('auth.newToLearnTogether')}{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              {t('auth.createAccount')}
            </Link>
          </p>
          <Link to="/guest" className="text-primary font-semibold hover:underline">
            {t('auth.guestLink')}
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
