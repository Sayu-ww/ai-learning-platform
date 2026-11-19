import { useEffect, useRef, useState } from 'react';
import { socketService } from '@lib/socket/socket.service';
import { Button } from '@components/ui/button';
import { Eraser, Minus, MousePointer2, Pencil, Square, Circle, Type, Undo, Redo, Trash2 } from 'lucide-react';
import { useAuthStore } from '@stores/auth.store';

interface Point {
  x: number;
  y: number;
}

interface DrawAction {
  id: string;
  type: 'path' | 'line' | 'rectangle' | 'circle' | 'text';
  points?: Point[];
  start?: Point;
  end?: Point;
  text?: string;
  color: string;
  width: number;
  userId: string;
}

type Tool = 'select' | 'pen' | 'line' | 'rectangle' | 'circle' | 'text' | 'eraser';

interface WhiteboardProps {
  roomId: string;
}

export default function Whiteboard({ roomId }: WhiteboardProps) {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id || 'anonymous';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);
  const [actions, setActions] = useState<DrawAction[]>([]);
  const [currentAction, setCurrentAction] = useState<DrawAction | null>(null);
  const [history, setHistory] = useState<DrawAction[][]>([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool === 'select') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const actionId = `${Date.now()}-${Math.random()}`;

    if (tool === 'pen') {
      const action: DrawAction = {
        id: actionId,
        type: 'path',
        points: [{ x, y }],
        color,
        width: lineWidth,
        userId,
      };
      setCurrentAction(action);
    } else if (tool === 'line' || tool === 'rectangle' || tool === 'circle') {
      const action: DrawAction = {
        id: actionId,
        type: tool,
        start: { x, y },
        end: { x, y },
        color,
        width: lineWidth,
        userId,
      };
      setCurrentAction(action);
    } else if (tool === 'eraser') {
      const newActions = actions.filter((action) => {
        return !isPointInAction(action, { x, y });
      });
      setActions(newActions);
      broadcastClear();
    }

    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentAction) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'pen' && currentAction.type === 'path') {
      setCurrentAction({
        ...currentAction,
        points: [...(currentAction.points || []), { x, y }],
      });
    } else if (tool === 'eraser') {
      const newActions = actions.filter((action) => {
        return !isPointInAction(action, { x, y });
      });
      setActions(newActions);
    } else if (currentAction.start) {
      setCurrentAction({
        ...currentAction,
        end: { x, y },
      });
    }
  };

  const stopDrawing = () => {
    if (currentAction && isDrawing) {
      const newActions = [...actions, currentAction];
      setActions(newActions);
      addToHistory(newActions);
      broadcastAction(currentAction);
      setCurrentAction(null);
    }
    setIsDrawing(false);
  };

  const isPointInAction = (action: DrawAction, point: Point): boolean => {
    const threshold = 10;
    if (action.type === 'path' && action.points) {
      return action.points.some(
        (p) => Math.abs(p.x - point.x) < threshold && Math.abs(p.y - point.y) < threshold
      );
    }
    return false;
  };

  const addToHistory = (newActions: DrawAction[]) => {
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(newActions);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const undo = () => {
    if (historyStep > 0) {
      const newStep = historyStep - 1;
      setHistoryStep(newStep);
      setActions(history[newStep]);
      broadcastClear();
    }
  };

  const redo = () => {
    if (historyStep < history.length - 1) {
      const newStep = historyStep + 1;
      setHistoryStep(newStep);
      setActions(history[newStep]);
      broadcastClear();
    }
  };

  const clearCanvas = () => {
    setActions([]);
    setHistory([[]]);
    setHistoryStep(0);
    broadcastClear();
  };

  const broadcastAction = (action: DrawAction) => {
    const socket = socketService.getSocket();
    if (socket) {
      socket.emit('board:draw', { roomId, action });
    }
  };

  const broadcastClear = () => {
    const socket = socketService.getSocket();
    if (socket) {
      socket.emit('board:clear', { roomId });
    }
  };

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const handleDraw = ({ action }: { action: DrawAction }) => {
      setActions((prev) => [...prev, action]);
    };

    const handleClear = () => {
      setActions([]);
    };

    socket.on('board:draw', handleDraw);
    socket.on('board:clear', handleClear);

    return () => {
      socket.off('board:draw', handleDraw);
      socket.off('board:clear', handleClear);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Очистить canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Рисовать все действия
    [...actions, ...(currentAction ? [currentAction] : [])].forEach((action) => {
      ctx.strokeStyle = action.color;
      ctx.lineWidth = action.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (action.type === 'path' && action.points && action.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(action.points[0].x, action.points[0].y);
        action.points.forEach((point) => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      } else if (action.start && action.end) {
        ctx.beginPath();
        if (action.type === 'line') {
          ctx.moveTo(action.start.x, action.start.y);
          ctx.lineTo(action.end.x, action.end.y);
        } else if (action.type === 'rectangle') {
          ctx.rect(
            action.start.x,
            action.start.y,
            action.end.x - action.start.x,
            action.end.y - action.start.y
          );
        } else if (action.type === 'circle') {
          const radius = Math.sqrt(
            Math.pow(action.end.x - action.start.x, 2) + Math.pow(action.end.y - action.start.y, 2)
          );
          ctx.arc(action.start.x, action.start.y, radius, 0, 2 * Math.PI);
        }
        ctx.stroke();
      }
    });
  }, [actions, currentAction]);

  const tools: { icon: React.ReactNode; value: Tool; label: string }[] = [
    { icon: <MousePointer2 className="size-4" />, value: 'select', label: 'Select' },
    { icon: <Pencil className="size-4" />, value: 'pen', label: 'Pen' },
    { icon: <Minus className="size-4" />, value: 'line', label: 'Line' },
    { icon: <Square className="size-4" />, value: 'rectangle', label: 'Rectangle' },
    { icon: <Circle className="size-4" />, value: 'circle', label: 'Circle' },
    { icon: <Type className="size-4" />, value: 'text', label: 'Text' },
    { icon: <Eraser className="size-4" />, value: 'eraser', label: 'Eraser' },
  ];

  const colors = ['#000000', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  return (
    <div className="flex flex-col space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-accent p-3">
        <div className="flex items-center gap-1 rounded-md bg-background p-1">
          {tools.map((t) => (
            <Button
              key={t.value}
              size="sm"
              variant={tool === t.value ? 'default' : 'ghost'}
              onClick={() => setTool(t.value)}
              className="h-8 w-8 p-0"
              title={t.label}
            >
              {t.icon}
            </Button>
          ))}
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-1">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`size-6 rounded-full border-2 transition-all ${
                color === c ? 'border-foreground scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={undo}
            disabled={historyStep <= 0}
            className="h-8 w-8 p-0"
            title="Undo"
          >
            <Undo className="size-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={redo}
            disabled={historyStep >= history.length - 1}
            className="h-8 w-8 p-0"
            title="Redo"
          >
            <Redo className="size-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={clearCanvas}
            className="h-8 w-8 p-0"
            title="Clear all"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">Width:</label>
          <input
            type="range"
            min="1"
            max="20"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="h-1 w-20"
          />
          <span className="text-xs text-muted-foreground">{lineWidth}px</span>
        </div>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-white">
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="h-full w-full cursor-crosshair"
          style={{ cursor: tool === 'select' ? 'default' : 'crosshair' }}
        />
      </div>
    </div>
  );
}
