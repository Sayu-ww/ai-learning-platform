import { Bot } from 'lucide-react';
import {
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import type { ManagedAIModel } from '../type/managed-ai.type';
import type { AIConfig } from '../type/ai-chat.type';
import { AIConfigDialog } from './ai-config-dialog.component';

interface Props {
  organizationManaged: boolean;
  accessMode: AIConfig['accessMode'];
  config: AIConfig;
  models: ManagedAIModel[];
  model: string;
  onAccessModeChange: (mode: AIConfig['accessMode']) => void;
  onModelChange: (model: string) => void;
  onSaveConfig: (config: AIConfig) => void;
}

export function AIChatHeader({
  organizationManaged,
  accessMode,
  config,
  models,
  model,
  onAccessModeChange,
  onModelChange,
  onSaveConfig,
}: Props) {
  const useManagedAI = organizationManaged || accessMode === 'managed';

  return (
    <CardHeader className="flex-row items-center justify-between space-y-0 border-b px-4 py-4">
      <CardTitle className="flex items-center gap-2 text-base">
        <Bot className="size-4" />
        AI Assistant
      </CardTitle>
      <div className="flex items-center gap-2">
        {!organizationManaged && (
          <Select
            value={accessMode}
            onValueChange={(value) =>
              onAccessModeChange(value === 'managed' ? 'managed' : 'direct')
            }
          >
            <SelectTrigger aria-label="AI access mode" className="h-9 max-w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="direct">My provider</SelectItem>
              <SelectItem value="managed">Platform AI</SelectItem>
            </SelectContent>
          </Select>
        )}
        {useManagedAI && (
          <Select value={model} onValueChange={onModelChange} disabled={!models.length}>
            <SelectTrigger aria-label="AI model" className="h-9 max-w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {models.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {!organizationManaged && <AIConfigDialog config={config} onSave={onSaveConfig} />}
      </div>
    </CardHeader>
  );
}
