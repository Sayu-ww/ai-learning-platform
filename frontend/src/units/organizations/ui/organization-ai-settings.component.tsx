import {
  useManagedAIOrganizationSettingsQuery,
} from '@units/ai-chat';
import { OrganizationAISettingsForm } from './organization-ai-settings-form.component';

interface Props {
  organizationId: string;
}

export function OrganizationAISettings({ organizationId }: Props) {
  const settingsQuery = useManagedAIOrganizationSettingsQuery(organizationId);

  if (settingsQuery.isLoading) {
    return <p className="text-muted-foreground text-sm">Loading AI settings...</p>;
  }
  if (settingsQuery.isError || !settingsQuery.data) {
    return (
      <p role="alert" className="text-destructive text-sm">
        {settingsQuery.error instanceof Error
          ? settingsQuery.error.message
          : 'Could not load organization AI settings.'}
      </p>
    );
  }

  return (
    <OrganizationAISettingsForm
      key={organizationId}
      organizationId={organizationId}
      settings={settingsQuery.data}
    />
  );
}
