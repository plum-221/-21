import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Plus, Check, Palette, GripHorizontal } from 'lucide-react';
import { CanvasNode, NodeColor, ToolType } from '../types';
import { COLOR_MAP } from '../constants';

interface NodeCardProps {
  node: CanvasNode;
  selected: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onUpdate: (id: string, updates: Partial<CanvasNode>) => void;
  onDelete: (id: string) => void;
  scale: number;
  activeTool: ToolType;
  onStartConnect: (id: string) => void;
  isConnectSource: boolean;
}

const COLORS: NodeColor[] = ['yellow', 'blue', 'green', 'rose', 'purple', 'slate'];

export const NodeCard: React.FC<NodeCardProps> = ({
  node,
  selected,
  onSelect,
  onUpdate,
  onDelete,
  scale,
  activeTool,
  onStartConnect,
  isConnectSource,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const colors = COLOR_MAP[node.color] || COLOR_MAP.yellow;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeTool === 'connect') {
      onStartConnect(node.id);
      return;
    }
    if (activeTool === 'select') {
      onSelect(node.id, e);
    }
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const currentTodos = node.todos || [];
    onUpdate(node.id, {
      todos: [...currentTodos, { id: `t-${Date.now()}`, text: newTodoText.trim(), done: false }],
    });
    setNewTodoText('');
  };

  const handleToggleTodo = (todoId: string) => {
    const currentTodos = node.todos || [];
    onUpdate(node.id, {
      todos: currentTodos.map((t) => (t.id === todoId ? { ...t, done: !t.done } : t)),
    });
  };

  const handleDeleteTodo = (todoId: string) => {
    const currentTodos = node.todos || [];
    onUpdate(node.id, {
      todos: currentTodos.filter((t) => t.id !== todoId),
    });
  };

  return (
    <div
      id={node.id}
      style={{
        transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
        width: `${node.width}px`,
        minHeight: `${node.height}px`,
      }}
      onMouseDown={handleMouseDown}
      className={`absolute top-0 left-0 rounded-2xl transition-shadow flex flex-col overflow-hidden select-none border-2 ${
        colors.bg
      } ${colors.border} ${
        selected ? 'ring-4 ring-indigo-500/40 shadow-2xl z-40' : 'shadow-lg hover:shadow-xl z-20'
      } ${activeTool === 'connect' ? 'cursor-pointer hover:ring-4 hover:ring-emerald-400' : ''} ${
        isConnectSource ? 'ring-4 ring-emerald-500 animate-pulse' : ''
      }`}
    >
      {/* 卡片顶部拖拽与控制栏 */}
      <div
        className={`px-3 py-2 flex items-center justify-between border-b ${colors.border} ${colors.header} ${
          activeTool === 'select' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div className="flex items-center gap-1.5 overflow-hidden flex-1 mr-2">
          <GripHorizontal className="w-4 h-4 opacity-50 flex-shrink-0" />
          <input
            type="text"
            value={node.title}
            onChange={(e) => onUpdate(node.id, { title: e.target.value })}
            placeholder="无标题节点..."
            className="bg-transparent font-semibold text-sm outline-none w-full truncate placeholder:text-slate-400 focus:bg-white/50 px-1 rounded transition-colors"
            onMouseDown={(e) => e.stopPropagation()}
          />
        </div>

        <div className="flex items-center gap-1 flex-shrink-0" onMouseDown={(e) => e.stopPropagation()}>
          <div className="relative">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-1 rounded-lg hover:bg-black/10 transition-colors opacity-70 hover:opacity-100"
              title="修改卡片颜色"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>

            {showColorPicker && (
              <div className="absolute right-0 top-8 bg-white p-2 rounded-xl shadow-xl border border-slate-200 flex gap-1.5 z-50">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      onUpdate(node.id, { color: c });
                      setShowColorPicker(false);
                    }}
                    className={`w-5 h-5 rounded-full border border-black/10 transition-transform hover:scale-110 flex items-center justify-center ${
                      COLOR_MAP[c].header
                    }`}
                  >
                    {node.color === c && <Check className="w-3 h-3 text-current" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onDelete(node.id)}
            className="p-1 rounded-lg hover:bg-rose-500 hover:text-white transition-colors opacity-70 hover:opacity-100 text-rose-700"
            title="删除此卡片"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 卡片内容区域 */}
      <div className={`p-3.5 flex-1 flex flex-col ${colors.text} text-sm overflow-auto`}>
        {node.type === 'note' ? (
          <textarea
            value={node.content}
            onChange={(e) => onUpdate(node.id, { content: e.target.value })}
            placeholder="写下你的想法、思考或备忘录..."
            className="w-full flex-1 bg-transparent resize-none outline-none leading-relaxed min-h-[140px] placeholder:text-slate-400 font-sans"
            onMouseDown={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="space-y-2 flex-1 flex flex-col" onMouseDown={(e) => e.stopPropagation()}>
            <div className="space-y-1.5 flex-1 max-h-[220px] overflow-y-auto pr-1">
              {(node.todos || []).map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-black/5 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => handleToggleTodo(todo.id)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer accent-indigo-600"
                  />
                  <span
                    className={`flex-1 text-xs sm:text-sm transition-all ${
                      todo.done ? 'line-through opacity-50 italic' : 'font-medium'
                    }`}
                  >
                    {todo.text}
                  </span>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddTodo} className="pt-2 border-t border-black/10 flex gap-1 mt-auto">
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="添加待办事项..."
                className="flex-1 bg-white/60 focus:bg-white px-2.5 py-1.5 rounded-xl text-xs outline-none border border-black/10 focus:border-indigo-400 transition-all shadow-sm placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-xl text-xs font-medium transition-all shadow active:scale-95 flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
