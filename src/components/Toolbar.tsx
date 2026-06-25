import React from 'react';
import { 
  MousePointer, 
  Hand, 
  StickyNote, 
  CheckSquare, 
  Share2, 
  Trash2, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  HelpCircle
} from 'lucide-react';
import { ToolType } from '../types';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  onAddNode: (type: 'note' | 'todo') => void;
  onClear: () => void;
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  connectSource: string | null;
  onCancelConnect: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  setActiveTool,
  onAddNode,
  onClear,
  scale,
  onZoomIn,
  onZoomOut,
  onResetView,
  connectSource,
  onCancelConnect,
}) => {
  const [showHelp, setShowHelp] = React.useState(false);

  return (
    <>
      {/* 底部中央主工具栏 */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-slate-900/90 text-white px-4 py-2.5 rounded-2xl shadow-2xl backdrop-blur-md border border-slate-700/50 select-none">
        <button
          onClick={() => setActiveTool('select')}
          className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm font-medium ${
            activeTool === 'select' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
          title="选择与拖拽节点 (V)"
        >
          <MousePointer className="w-4 h-4" />
          <span className="hidden sm:inline">选择</span>
        </button>

        <button
          onClick={() => setActiveTool('pan')}
          className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm font-medium ${
            activeTool === 'pan' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
          title="平移画布视角 (H 或按住空格键)"
        >
          <Hand className="w-4 h-4" />
          <span className="hidden sm:inline">抓手</span>
        </button>

        <div className="w-px h-6 bg-slate-700 mx-1" />

        <button
          onClick={() => onAddNode('note')}
          className="p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:bg-amber-500/20 active:scale-95"
          title="在中央创建新便签"
        >
          <StickyNote className="w-4 h-4" />
          <span className="hidden sm:inline">便签贴纸</span>
        </button>

        <button
          onClick={() => onAddNode('todo')}
          className="p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm font-medium text-sky-300 hover:bg-sky-500/20 active:scale-95"
          title="在中央创建新待办卡片"
        >
          <CheckSquare className="w-4 h-4" />
          <span className="hidden sm:inline">待办卡片</span>
        </button>

        <button
          onClick={() => {
            if (activeTool === 'connect') {
              onCancelConnect();
              setActiveTool('select');
            } else {
              setActiveTool('connect');
            }
          }}
          className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm font-medium ${
            activeTool === 'connect' || connectSource
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 animate-pulse' 
              : 'text-emerald-400 hover:bg-emerald-500/20'
          }`}
          title="连接节点模式：点击起点卡片再点击终点卡片"
        >
          <Share2 className="w-4 h-4" />
          <span className="hidden sm:inline">{connectSource ? '请点击终点' : '连线'}</span>
        </button>

        <div className="w-px h-6 bg-slate-700 mx-1" />

        <button
          onClick={() => {
            if (window.confirm('确定要清空当前所有便签与连线吗？')) {
              onClear();
            }
          }}
          className="p-2.5 rounded-xl transition-all text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 active:scale-95"
          title="清空画布"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* 右下角缩放控制栏 */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-1 bg-white/90 text-slate-800 px-3 py-1.5 rounded-xl shadow-lg border border-slate-200/80 backdrop-blur-md select-none text-xs font-mono">
        <button
          onClick={onZoomOut}
          className="p-1.5 rounded-lg hover:bg-slate-100 active:scale-90 transition-all text-slate-600"
          title="缩小 (-)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={onResetView}
          className="px-2 py-1 font-semibold text-indigo-600 hover:bg-indigo-50 rounded-md transition-all text-center min-w-[50px]"
          title="重置到 100% 并定位中央"
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          onClick={onZoomIn}
          className="p-1.5 rounded-lg hover:bg-slate-100 active:scale-90 transition-all text-slate-600"
          title="放大 (+)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      {/* 右上角操作指引悬浮按钮 */}
      <div className="fixed top-6 right-6 z-50 select-none">
        <button
          onClick={() => setShowHelp(!showHelp)}
          className={`p-2.5 rounded-xl flex items-center gap-2 shadow-md transition-all ${
            showHelp 
              ? 'bg-indigo-600 text-white' 
              : 'bg-white/90 text-slate-700 hover:bg-white border border-slate-200 backdrop-blur-md'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span className="text-xs font-medium">快捷指引</span>
        </button>

        {showHelp && (
          <div className="absolute right-0 top-12 w-64 bg-slate-900/95 text-slate-200 p-4 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl text-xs space-y-3">
            <h4 className="font-semibold text-white text-sm border-b border-slate-700 pb-2">✨ 无限画布操作提示</h4>
            <div className="space-y-2 leading-relaxed">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">缩放画布</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-mono">鼠标滚轮</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">视角平移</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-mono">按住空格 + 拖拽</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">中键拖拽</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-mono">按下滚轮中键</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">删除选中</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-mono">点击右上角删除</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">建立连线</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-mono">连线模式点首尾</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
