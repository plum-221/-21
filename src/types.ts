export type ToolType = 'select' | 'pan' | 'note' | 'todo' | 'connect';

export type NodeColor = 'yellow' | 'blue' | 'green' | 'rose' | 'purple' | 'slate';

export interface CanvasNode {
  id: string;
  type: 'note' | 'todo';
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  content: string;
  color: NodeColor;
  todos?: { id: string; text: string; done: boolean }[];
}

export interface Connection {
  id: string;
  from: string;
  to: string;
}

export interface Viewport {
  x: number;
  y: number;
  scale: number;
}
