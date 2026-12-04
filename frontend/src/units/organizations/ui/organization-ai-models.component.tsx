import type { ManagedAIModel } from '@units/ai-chat';

interface Props {
  models: ManagedAIModel[];
  selectedModels: string[];
  onChange: (modelId: string, checked: boolean) => void;
}

export function OrganizationAIModels({ models, selectedModels, onChange }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Available models</p>
      {models.length ? (
        <div className="max-h-24 space-y-2 overflow-y-auto pr-2">
          {models.map((model) => (
            <label key={model.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectedModels.includes(model.id)}
                onChange={(event) => onChange(model.id, event.target.checked)}
              />
              <span>{model.name}</span>
              <span className="text-muted-foreground">({model.id})</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          No models are available. The managed catalog must be configured by the platform.
        </p>
      )}
    </div>
  );
}
