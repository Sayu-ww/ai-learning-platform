import type { FormEvent, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { useUpdateProfileMutation } from '@units/auth';
import type { Profile } from '@units/auth';
import { Button, CardContent, Input, Textarea } from '@shared/ui';

interface Props {
  profile: Profile;
  email: string;
  onSuccess: () => void;
}

export function ProfileEditForm({ profile, email, onSuccess }: Props) {
  const updateProfile = useUpdateProfileMutation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateProfile.mutate(
      {
        displayName: String(formData.get('displayName') ?? '').trim(),
        avatarUrl: String(formData.get('avatarUrl') ?? '').trim(),
        bio: String(formData.get('bio') ?? '').trim(),
        language: formData.get('language') === 'ru' ? 'ru' : 'en',
      },
      { onSuccess },
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
        <ProfileField label="Display name">
          <Input
            name="displayName"
            defaultValue={profile.displayName}
            minLength={2}
            maxLength={100}
            required
          />
        </ProfileField>
        <ProfileField label="Email">
          <Input value={email} readOnly aria-readonly="true" />
        </ProfileField>
        <ProfileField label="Avatar URL">
          <Input name="avatarUrl" type="url" defaultValue={profile.avatarUrl ?? ''} />
        </ProfileField>
        <ProfileField label="Language">
          <select
            name="language"
            defaultValue={profile.language}
            className="border-input bg-background ring-offset-background focus-visible:ring-ring h-9 w-full rounded-md border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <option value="en">English</option>
            <option value="ru">Русский</option>
          </select>
        </ProfileField>
        <ProfileField label="About" className="sm:col-span-2">
          <Textarea name="bio" defaultValue={profile.bio ?? ''} maxLength={500} />
        </ProfileField>
        {updateProfile.isError && (
          <p role="alert" className="text-destructive text-sm sm:col-span-2">
            Could not update your profile. Please try again.
          </p>
        )}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" disabled={updateProfile.isPending}>
            <Check className="mr-2 size-4" />
            {updateProfile.isPending ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </CardContent>
    </form>
  );
}

function ProfileField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 text-sm font-medium ${className ?? ''}`}>
      {label}
      {children}
    </label>
  );
}