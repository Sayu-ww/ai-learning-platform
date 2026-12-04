import { Button } from '@shared/ui';

const QUICK_PROMPTS = [
  'Explain this more simply',
  'Give me a hint',
  'Summarize the key ideas',
  'Quiz me on this topic',
];

interface Props {
  disabled: boolean;
  onSelect: (prompt: string) => void;
}

export function AIChatQuickPrompts({ disabled, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-1 px-3">
      {QUICK_PROMPTS.map((prompt) => (
        <Button
          key={prompt}
          type="button"
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
        >
          {prompt}
        </Button>
      ))}
    </div>
  );
}
