import { useWhiteboard } from '../service/use-whiteboard';
import { WhiteboardToolbar } from './WhiteboardToolbar';

interface Props {
  roomId: string;
}

export default function Whiteboard({ roomId }: Props) {
  const board = useWhiteboard({ roomId });

  return (
    <div className="flex flex-col space-y-3">
      <WhiteboardToolbar
        tool={board.tool}
        color={board.color}
        lineWidth={board.lineWidth}
        historyStep={board.historyStep}
        historyLength={board.historyLength}
        onToolChange={board.setTool}
        onColorChange={board.setColor}
        onLineWidthChange={board.setLineWidth}
        onUndo={board.undo}
        onRedo={board.redo}
        onClear={board.clearCanvas}
      />
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-white">
        <canvas
          ref={board.canvasRef}
          width={1280}
          height={720}
          onMouseDown={board.startDrawing}
          onMouseMove={board.draw}
          onMouseUp={board.stopDrawing}
          onMouseLeave={board.stopDrawing}
          className="h-full w-full cursor-crosshair"
          style={{ cursor: board.tool === 'select' ? 'default' : 'crosshair' }}
          aria-label="Collaborative whiteboard"
        />
      </div>
    </div>
  );
}
