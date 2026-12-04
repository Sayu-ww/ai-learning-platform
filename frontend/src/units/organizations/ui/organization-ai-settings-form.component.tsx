import { useState } from 'react';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import {
  useUpdateOrganizationAISettingsMutation,
  type OrganizationAISettings,
} from '@units/ai-chat';
import { OrganizationAIModels } from './organization-ai-models.component';

interface Props {
  organizationId: string;
  settings: OrganizationAISettings;
}

export function OrganizationAISettingsForm({ organizationId, settings }: Props) {
  const [enabled, setEnabled] = useState(settings.enabled);
  const [billingMode, setBillingMode] = useState(settings.billingMode);
  const [allowedModels, setAllowedModels] = useState(settings.allowedModels);
  const [providerApiKey, setProviderApiKey] = useState('');
  const [clearProviderApiKey, setClearProviderApiKey] = useState(false);
  const updateSettings = useUpdateOrganizationAISettingsMutation(organizationId);
  const toggleModel = (modelId: string, checked: boolean) => {
    setAllowedModels((current) =>
      checked ? [...current, modelId] : current.filter((id) => id !== modelId),
    );
  };
  const save = () => {
    updateSettings.mutate({
      enabled,
      billingMode,
      allowedModels,
      ...(providerApiKey.trim() ? { providerApiKey: providerApiKey.trim() } : {}),
      ...(clearProviderApiKey ? { clearProviderApiKey: true } : {}),
    });
  };

  return (
    <section className="space-y-4 border-t pt-5">
      <div>
        <h3 className="font-medium">Managed AI</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          Select models available in company rooms. Provider keys are stored encrypted by the
          platform and are never sent to desktop clients.
        </p>
      </div>
      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        Enable AI for this organization
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Who pays for requests?
        <Select
          value={billingMode}
          onValueChange={(value) => setBillingMode(value === 'byok' ? 'byok' : 'platform')}
        >
          <SelectTrigger aria-label="Who pays for requests?">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="platform">Platform account</SelectItem>
            <SelectItem value="byok">Organization OpenRouter key</SelectItem>
          </SelectContent>
        </Select>
      </label>
      {billingMode === 'byok' && (
        <div className="space-y-2">
          <label htmlFor="organization-ai-key" className="text-sm font-medium">
            OpenRouter API key
          </label>
          <Input
            id="organization-ai-key"
            type="password"
            autoComplete="new-password"
            value={providerApiKey}
            onChange={(event) => {
              setProviderApiKey(event.target.value);
              setClearProviderApiKey(false);
            }}
            placeholder={settings.hasProviderApiKey ? 'Key saved securely' : 'Enter API key'}
          />
          {settings.hasProviderApiKey && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={clearProviderApiKey}
                onChange={(event) => {
                  setClearProviderApiKey(event.target.checked);
                  if (event.target.checked) setProviderApiKey('');
                }}
              />
              Remove saved key
            </label>
          )}
        </div>
      )}
      <OrganizationAIModels
        models={settings.catalog}
        selectedModels={allowedModels}
        onChange={toggleModel}
      />
      {billingMode === 'platform' && (
        <p className="text-muted-foreground text-xs">
          Monthly use: {settings.monthlyUsage} / {settings.monthlyRequestLimit} requests.
        </p>
      )}
      {updateSettings.isError && (
        <p role="alert" className="text-destructive text-sm">
          {updateSettings.error instanceof Error
            ? updateSettings.error.message
            : 'Could not save AI settings.'}
        </p>
      )}
      <Button type="button" disabled={updateSettings.isPending} onClick={save}>
        {updateSettings.isPending ? 'Saving...' : 'Save AI settings'}
      </Button>
    </section>
  );
}
