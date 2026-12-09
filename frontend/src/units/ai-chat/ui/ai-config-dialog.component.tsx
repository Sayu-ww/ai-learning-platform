import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import { useState } from 'react';
import type { AIConfig } from '../type/ai-chat.type';

interface Props {
  config: AIConfig;
  onSave: (config: AIConfig) => void;
}

export function AIConfigDialog({ config, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(config);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setDraft(config);
    setOpen(nextOpen);
  };
  const handleSave = () => {
    onSave(draft);
    setOpen(false);
  };
  const handleProviderChange = (provider: AIConfig['provider']) => {
    if (provider === 'omniroute') {
      setDraft({
        ...draft,
        provider,
        apiHost: 'http://127.0.0.1:20128/v1',
        model: 'auto',
      });
      return;
    }
    if (provider === 'ollama') {
      setDraft({ ...draft, provider, apiHost: 'http://localhost:11434', model: 'llama2' });
      return;
    }
    setDraft({ ...draft, provider, apiHost: 'https://api.openai.com', model: 'gpt-4o-mini' });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" aria-label="AI settings">
          <span aria-hidden="true">⚙</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>AI Configuration</DialogTitle>
          <DialogDescription>
            Choose OmniRoute, Ollama, or another OpenAI-compatible provider.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Select
              value={draft.provider}
              onValueChange={(value) => handleProviderChange(value as AIConfig['provider'])}
            >
              <SelectTrigger id="provider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="omniroute">OmniRoute</SelectItem>
                <SelectItem value="ollama">Ollama</SelectItem>
                <SelectItem value="openai">OpenAI-compatible</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <ConfigField
            id="api-host"
            label="API Host"
            value={draft.apiHost}
            placeholder={
              draft.provider === 'omniroute'
                ? 'http://127.0.0.1:20128/v1'
                : draft.provider === 'ollama'
                  ? 'http://localhost:11434'
                  : 'https://api.openai.com'
            }
            onChange={(apiHost) => setDraft({ ...draft, apiHost })}
          />
          <ConfigField
            id="api-key"
            label={
              draft.provider === 'omniroute'
                ? 'OmniRoute Gateway Key (not saved)'
                : 'API Key (not saved)'
            }
            value={draft.apiKey}
            placeholder={
              draft.provider === 'omniroute' ? 'Gateway bearer key' : 'Optional for local models'
            }
            onChange={(apiKey) => setDraft({ ...draft, apiKey })}
            isSecret
          />
          <ConfigField
            id="model"
            label={draft.provider === 'omniroute' ? 'Model ID' : 'Model Name'}
            value={draft.model}
            placeholder={
              draft.provider === 'omniroute'
                ? 'bzl/glyph-cluster, cc/claude-opus-4-6, or auto'
                : 'llama2, gpt-4o-mini, or another provider model'
            }
            onChange={(model) => setDraft({ ...draft, model })}
          />
          {draft.provider === 'omniroute' && (
            <p className="text-muted-foreground -mt-2 text-xs">
              Enter the exact ID from OmniRoute&apos;s model catalog. Provider aliases use
              provider/model, for example bzl/glyph-cluster; the ID is sent unchanged.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  isSecret?: boolean;
  onChange: (value: string) => void;
}

function ConfigField({ id, label, value, placeholder, isSecret, onChange }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={isSecret ? 'password' : 'text'}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
