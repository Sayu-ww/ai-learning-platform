import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useAuthStore } from '@units/auth';
import { socketService } from '@shared/service/socket';
import type { DrawAction, DrawingTool, Point } from '../type/drawing.types';

interface Props {
  roomId: string;
}

function isPointInAction(action: DrawAction, point: Point) {
  const threshold = 10;
  return (
    action.type === 'path' &&
    Boolean(
      action.points?.some(
        (current) =>
          Math.abs(current.x - point.x) < threshold && Math.abs(current.y - point.y) < threshold,
      ),
    )
  );
}

export function useWhiteboard({ roomId }: Props) {
  const userId = useAuthStore((state) => state.user?.id ?? 'anonymous');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<DrawingTool>('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);
  const [actions, setActions] = useState<DrawAction[]>([]);
  const [currentAction, setCurrentAction] = useState<DrawAction | null>(null);
  const [history, setHistory] = useState<DrawAction[][]>([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  const broadcast = (event: 'board:draw' | 'board:clear', data?: { action: DrawAction }) => {
    socketService.getSocket()?.emit(event, { roomId, ...data });
  };

  const addToHistory = (nextActions: DrawAction[]) => {
    const nextHistory = [...history.slice(0, historyStep + 1), nextActions];
    setHistory(nextHistory);
    setHistoryStep(nextHistory.length - 1);
  };

  const startDrawing = (event: MouseEvent<HTMLCanvasElement>) => {
    if (tool === 'select') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };

    if (tool === 'pen') {
      setCurrentAction({
        id: `${Date.now()}-${Math.random()}`,
        type: 'path',
        points: [point],
        color,
        width: lineWidth,
        userId,
      });
    } else if (tool === 'line' || tool === 'rectangle' || tool === 'circle') {
      setCurrentAction({
        id: `${Date.now()}-${Math.random()}`,
        type: tool,
        start: point,
        end: point,
        color,
        width: lineWidth,
        userId,
      });
    } else if (tool === 'eraser') {
      setActions((current) => current.filter((action) => !isPointInAction(action, point)));
      broadcast('board:clear');
    }

    setIsDrawing(true);
  };

  const draw = (event: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentAction) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };

    if (tool === 'pen' && currentAction.type === 'path') {
      setCurrentAction({
        ...currentAction,
        points: [...(currentAction.points ?? []), point],
      });
    } else if (tool === 'eraser') {
      setActions((current) => current.filter((action) => !isPointInAction(action, point)));
    } else if (currentAction.start) {
      setCurrentAction({ ...currentAction, end: point });
    }
  };

  const stopDrawing = () => {
    if (currentAction && isDrawing) {
      const nextActions = [...actions, currentAction];
      setActions(nextActions);
      addToHistory(nextActions);
      broadcast('board:draw', { action: currentAction });
      setCurrentAction(null);
    }
    setIsDrawing(false);
  };

  const undo = () => {
    if (historyStep <= 0) return;
    const nextStep = historyStep - 1;
    setHistoryStep(nextStep);
    setActions(history[nextStep]);
    broadcast('board:clear');
  };

  const redo = () => {
    if (historyStep >= history.length - 1) return;
    const nextStep = historyStep + 1;
    setHistoryStep(nextStep);
    setActions(history[nextStep]);
    broadcast('board:clear');
  };

  const clearCanvas = () => {
    setActions([]);
    setHistory([[]]);
    setHistoryStep(0);
    broadcast('board:clear');
  };

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;
    const handleDraw = ({ action }: { action: DrawAction }) => {
      setActions((current) => [...current, action]);
    };
    const handleClear = () => setActions([]);
    socket.on('board:draw', handleDraw);
    socket.on('board:clear', handleClear);
    return () => {
      socket.off('board:draw', handleDraw);
      socket.off('board:clear', handleClear);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    [...actions, ...(currentAction ? [currentAction] : [])].forEach((action) => {
      context.strokeStyle = action.color;
      context.lineWidth = action.width;
      context.lineCap = 'round';
      context.lineJoin = 'round';

      if (action.type === 'path' && action.points?.length) {
        context.beginPath();
        context.moveTo(action.points[0].x, action.points[0].y);
        action.points.forEach((point) => context.lineTo(point.x, point.y));
        context.stroke();
      } else if (action.start && action.end) {
        context.beginPath();
        if (action.type === 'line') {
          context.moveTo(action.start.x, action.start.y);
          context.lineTo(action.end.x, action.end.y);
        } else if (action.type === 'rectangle') {
          context.rect(
            action.start.x,
            action.start.y,
            action.end.x - action.start.x,
            action.end.y - action.start.y,
          );
        } else if (action.type === 'circle') {
          const radius = Math.hypot(action.end.x - action.start.x, action.end.y - action.start.y);
          context.arc(action.start.x, action.start.y, radius, 0, 2 * Math.PI);
        }
        context.stroke();
      }
    });
  }, [actions, currentAction]);

  return {
    canvasRef,
    tool,
    setTool,
    color,
    setColor,
    lineWidth,
    setLineWidth,
    historyStep,
    historyLength: history.length,
    startDrawing,
    draw,
    stopDrawing,
    undo,
    redo,
    clearCanvas,
  };
}
