export interface Point {
  x: number;
  y: number;
}

export interface DrawAction {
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

export type DrawingTool = 'select' | 'pen' | 'line' | 'rectangle' | 'circle' | 'text' | 'eraser';
