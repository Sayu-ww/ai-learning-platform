import { useState } from 'react';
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
} from '@shared/ui';
import type { AIConfig } from '../type/ai-chat.types';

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
            Configure an OpenAI-compatible provider or a local model such as Ollama.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <ConfigField
            id="api-host"
            label="API Host"
            value={draft.apiHost}
            placeholder="http://localhost:11434 or https://api.openai.com"
            onChange={(apiHost) => setDraft({ ...draft, apiHost })}
          />
          <ConfigField
            id="api-key"
            label="API Key (not saved)"
            value={draft.apiKey}
            placeholder="Optional for local models"
            onChange={(apiKey) => setDraft({ ...draft, apiKey })}
            isSecret
          />
          <ConfigField
            id="model"
            label="Model Name"
            value={draft.model}
            placeholder="llama2, gpt-4, or another provider model"
            onChange={(model) => setDraft({ ...draft, model })}
          />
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
