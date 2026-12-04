import { AuthLayout } from '@widgets/auth-layout';
import { GuestEntryForm } from '@widgets/auth-forms';

export default function GuestRoute() {
  return (
    <AuthLayout>
      <GuestEntryForm />
    </AuthLayout>
  );
}
