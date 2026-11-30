import { AuthLayout } from '@widgets/auth-layout';
import { LoginForm } from '@widgets/auth-forms';

export default function LoginRoute() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
