import { AuthLayout } from '@widgets/auth-layout';
import { RegisterForm } from '@widgets/auth-forms';

export default function RegisterRoute() {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}
