import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useLogin } from '@units/auth';
import { AuthLayout } from '@widgets/auth-layout';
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

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    login.mutate({ email, password }, { onSuccess: () => navigate('/dashboard') });
  };

  return (
    <AuthLayout>
      <Card className="border-border/70 shadow-foreground/5 shadow-xl">
        <CardHeader className="space-y-2 pb-5">
          <CardTitle className="text-2xl font-semibold tracking-tight">Welcome back</CardTitle>
          <CardDescription>Sign in to pick up where you left off.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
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
                <p className="text-destructive text-sm">Invalid credentials. Please try again.</p>
              </div>
            )}

            <Button type="submit" disabled={login.isPending} className="w-full rounded-xl">
              {login.isPending ? 'Signing in...' : 'Sign in'}
              {!login.isPending && <ArrowRight className="ml-2 size-4" />}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t px-6 py-5">
          <p className="text-muted-foreground text-sm">
            New to LearnTogether?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  );
}
