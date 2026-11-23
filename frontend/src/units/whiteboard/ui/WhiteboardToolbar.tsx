import {
  Circle,
  Eraser,
  Minus,
  MousePointer2,
  Pencil,
  Redo,
  Square,
  Trash2,
  Type,
  Undo,
} from 'lucide-react';
import { Button } from '@shared/ui';
import type { DrawingTool } from '../type/drawing.types';

const tools: { icon: typeof Pencil; value: DrawingTool; label: string }[] = [
  { icon: MousePointer2, value: 'select', label: 'Select' },
  { icon: Pencil, value: 'pen', label: 'Pen' },
  { icon: Minus, value: 'line', label: 'Line' },
  { icon: Square, value: 'rectangle', label: 'Rectangle' },
  { icon: Circle, value: 'circle', label: 'Circle' },
  { icon: Type, value: 'text', label: 'Text' },
  { icon: Eraser, value: 'eraser', label: 'Eraser' },
];

const colors = ['#000000', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

interface Props {
  tool: DrawingTool;
  color: string;
  lineWidth: number;
  historyStep: number;
  historyLength: number;
  onToolChange: (tool: DrawingTool) => void;
  onColorChange: (color: string) => void;
  onLineWidthChange: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
}

export function WhiteboardToolbar({
  tool,
  color,
  lineWidth,
  historyStep,
  historyLength,
  onToolChange,
  onColorChange,
  onLineWidthChange,
  onUndo,
  onRedo,
  onClear,
}: Props) {
  return (
    <div className="bg-accent flex flex-wrap items-center gap-2 rounded-lg p-3">
      <div className="bg-background flex items-center gap-1 rounded-md p-1">
        {tools.map(({ icon: Icon, value, label }) => (
          <Button
            key={value}
            size="sm"
            variant={tool === value ? 'default' : 'ghost'}
            onClick={() => onToolChange(value)}
            className="h-8 w-8 p-0"
            title={label}
          >
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
      <div className="bg-border h-6 w-px" />
      <div className="flex items-center gap-1">
        {colors.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onColorChange(value)}
            className={`size-6 rounded-full border-2 transition-all ${
              color === value ? 'border-foreground scale-110' : 'border-transparent'
            }`}
            style={{ backgroundColor: value }}
            title={value}
            aria-label={`Use ${value}`}
          />
        ))}
      </div>
      <div className="bg-border h-6 w-px" />
      <Button size="sm" variant="ghost" onClick={onUndo} disabled={historyStep <= 0} title="Undo">
        <Undo className="size-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={onRedo}
        disabled={historyStep >= historyLength - 1}
        title="Redo"
      >
        <Redo className="size-4" />
      </Button>
      <Button size="sm" variant="ghost" onClick={onClear} title="Clear all">
        <Trash2 className="size-4" />
      </Button>
      <label className="text-muted-foreground flex items-center gap-2 text-xs">
        Width
        <input
          type="range"
          min="1"
          max="20"
          value={lineWidth}
          onChange={(event) => onLineWidthChange(Number(event.target.value))}
          className="h-1 w-20"
          aria-label="Line width"
        />
        {lineWidth}px
      </label>
    </div>
  );
}
