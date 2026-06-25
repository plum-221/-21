import { CanvasNode, Connection, NodeColor } from './types';

export const COLOR_MAP: Record<NodeColor, { bg: string; border: string; header: string; text: string }> = {
  yellow: {
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    header: 'bg-amber-100 text-amber-900',
    text: 'text-amber-950',
  },
  blue: {
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    header: 'bg-sky-100 text-sky-900',
    text: 'text-sky-950',
  },
  green: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    header: 'bg-emerald-100 text-emerald-900',
    text: 'text-emerald-950',
  },
  rose: {
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    header: 'bg-rose-100 text-rose-900',
    text: 'text-rose-950',
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-300',
    header: 'bg-purple-100 text-purple-900',
    text: 'text-purple-950',
  },
  slate: {
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    header: 'bg-slate-200 text-slate-800',
    text: 'text-slate-900',
  },
};

export const INITIAL_NODES: CanvasNode[] = [
  {
    id: 'node-1',
    type: 'note',
    x: 100,
    y: 120,
    width: 280,
    height: 220,
    title: '👋 欢迎使用无限画布',
    content: '像小云雀一样，你可以自由滚动滚轮缩放画布，或者按住空格键/中键任意拖拽视角！\n\n试试点击下方工具栏添加新的便签吧。',
    color: 'yellow',
  },
  {
    id: 'node-2',
    type: 'todo',
    x: 460,
    y: 180,
    width: 300,
    height: 260,
    title: '🚀 画布功能清单',
    content: '',
    color: 'blue',
    todos: [
      { id: 't-1', text: '支持丝滑滚轮缩放与视角平移', done: true },
      { id: 't-2', text: '支持便签与待办卡片拖拽', done: true },
      { id: 't-3', text: '节点间动态连线指引箭头', done: true },
      { id: 't-4', text: '便签卡片自定义多色切换', done: false },
    ],
  },
  {
    id: 'node-3',
    type: 'note',
    x: 250,
    y: 420,
    width: 260,
    height: 180,
    title: '💡 灵感灵感区',
    content: '随时记录瞬间想法，把灵感节点用连接线串联起来，构建你的知识图谱。',
    color: 'green',
  },
];

export const INITIAL_CONNECTIONS: Connection[] = [
  { id: 'conn-1', from: 'node-1', to: 'node-2' },
  { id: 'conn-2', from: 'node-1', to: 'node-3' },
];
