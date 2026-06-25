import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CanvasNode, Connection, ToolType, Viewport } from './types';
import { INITIAL_NODES, INITIAL_CONNECTIONS } from './constants';
import { Toolbar } from './components/Toolbar';
import { NodeCard } from './components/NodeCard';
import { Connections } from './components/Connections';

const STORAGE_KEY = 'infinite_canvas_data_v1';

export default function App() {
  // 从本地存储加载初始数据
  const [nodes, setNodes] = useState<CanvasNode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.nodes && parsed.nodes.length > 0) return parsed.nodes;
      }
    } catch (e) {
      console.error('无法读取本地节点数据:', e);
    }
    return INITIAL_NODES;
  });

  const [connections, setConnections] = useState<Connection[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.connections) return parsed.connections;
      }
    } catch (e) {
      console.error('无法读取本地连线数据:', e);
    }
    return INITIAL_CONNECTIONS;
  });

  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, scale: 1 });
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  const isPanningRef = useRef(false);
  const isDraggingNodeRef = useRef(false);
  const isSpacePressedRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; nodeStartX?: number; nodeStartY?: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // 自动保存到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, connections }));
    } catch (e) {
      console.error('保存画布数据失败:', e);
    }
  }, [nodes, connections]);

  // 监听键盘空格键与快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space' && !isSpacePressedRef.current) {
        isSpacePressedRef.current = true;
      }
      if (e.key === 'v' || e.key === 'V') setActiveTool('select');
      if (e.key === 'h' || e.key === 'H') setActiveTool('pan');
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
        handleDeleteNode(selectedNodeId);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        isSpacePressedRef.current = false;
        isPanningRef.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedNodeId]);

  // 滚轮缩放与平移
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    // 如果按住 Ctrl 或是标准鼠标滚轮，进行缩放操作
    if (e.ctrlKey || !e.shiftKey) {
      const rect = container.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.88;
      setViewport((prev) => {
        const nextScale = Math.min(Math.max(prev.scale * zoomFactor, 0.15), 4);
        const actualZoom = nextScale / prev.scale;

        // 以鼠标指针为锚点进行计算
        const nextX = cursorX - (cursorX - prev.x) * actualZoom;
        const nextY = cursorY - (cursorY - prev.y) * actualZoom;

        return { x: nextX, y: nextY, scale: nextScale };
      });
    } else {
      // Shift + 滚轮水平平移
      setViewport((prev) => ({
        ...prev,
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
    }
  }, []);

  // 鼠标按下画布背景或卡片
  const handleMouseDown = (e: React.MouseEvent) => {
    // 中键按下 或 处于抓手模式 或 按住了空格键，开始画布平移
    if (e.button === 1 || activeTool === 'pan' || isSpacePressedRef.current) {
      isPanningRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    // 单击空白处取消选中与连线
    if (e.target === containerRef.current || (e.target as HTMLElement).tagName === 'svg') {
      setSelectedNodeId(null);
      if (activeTool === 'connect') {
        setConnectSourceId(null);
      }
    }
  };

  // 卡片节点拖拽选中
  const handleSelectNode = (id: string, e: React.MouseEvent) => {
    setSelectedNodeId(id);
    if (activeTool === 'select') {
      const node = nodes.find((n) => n.id === id);
      if (node) {
        isDraggingNodeRef.current = true;
        dragStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          nodeStartX: node.x,
          nodeStartY: node.y,
        };
      }
    }
  };

  // 画布上鼠标平移与卡片拖拽
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanningRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      dragStartRef.current = { x: e.clientX, y: e.clientY };

      setViewport((prev) => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy,
      }));
      return;
    }

    if (isDraggingNodeRef.current && selectedNodeId) {
      const dx = (e.clientX - dragStartRef.current.x) / viewport.scale;
      const dy = (e.clientY - dragStartRef.current.y) / viewport.scale;

      const startX = dragStartRef.current.nodeStartX ?? 0;
      const startY = dragStartRef.current.nodeStartY ?? 0;

      handleUpdateNode(selectedNodeId, {
        x: Math.round(startX + dx),
        y: Math.round(startY + dy),
      });
    }
  };

  const handleMouseUp = () => {
    isPanningRef.current = false;
    isDraggingNodeRef.current = false;
  };

  // 添加新节点到当前屏幕视口中央
  const handleAddNode = (type: 'note' | 'todo') => {
    const container = containerRef.current;
    const rectWidth = container?.clientWidth || window.innerWidth;
    const rectHeight = container?.clientHeight || window.innerHeight;

    // 将视口中心坐标反解为画布虚拟坐标
    const centerCanvasX = (rectWidth / 2 - viewport.x) / viewport.scale - 140;
    const centerCanvasY = (rectHeight / 2 - viewport.y) / viewport.scale - 100;

    const newNode: CanvasNode = {
      id: `node-${Date.now()}`,
      type,
      x: Math.round(centerCanvasX + (Math.random() - 0.5) * 40),
      y: Math.round(centerCanvasY + (Math.random() - 0.5) * 40),
      width: type === 'note' ? 280 : 300,
      height: type === 'note' ? 220 : 260,
      title: type === 'note' ? '📝 新想法便签' : '📌 待办卡片',
      content: '',
      color: ['yellow', 'blue', 'green', 'rose', 'purple'][Math.floor(Math.random() * 5)] as any,
      todos: type === 'todo' ? [{ id: `t-${Date.now()}`, text: '点击输入新任务', done: false }] : undefined,
    };

    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    setActiveTool('select');
  };

  const handleUpdateNode = (id: string, updates: Partial<CanvasNode>) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
  };

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setConnections((prev) => prev.filter((c) => c.from !== id && c.to !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const handleDeleteConnection = (connId: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== connId));
  };

  const handleStartConnect = (nodeId: string) => {
    if (!connectSourceId) {
      setConnectSourceId(nodeId);
    } else if (connectSourceId !== nodeId) {
      // 避免重复连接
      const exists = connections.some(
        (c) => (c.from === connectSourceId && c.to === nodeId) || (c.from === nodeId && c.to === connectSourceId)
      );
      if (!exists) {
        setConnections((prev) => [
          ...prev,
          { id: `conn-${Date.now()}`, from: connectSourceId, to: nodeId },
        ]);
      }
      setConnectSourceId(null);
      setActiveTool('select');
    }
  };

  const handleClearCanvas = () => {
    setNodes([]);
    setConnections([]);
    setSelectedNodeId(null);
    setConnectSourceId(null);
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className={`relative w-screen h-screen overflow-hidden bg-[#faf8f5] select-none ${
        activeTool === 'pan' || isSpacePressedRef.current ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      {/* 动态点阵网格背景 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `radial-gradient(#94a3b8 1.5px, transparent 1.5px)`,
          backgroundSize: `${24 * viewport.scale}px ${24 * viewport.scale}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        }}
      />

      {/* 画布核心视口变换容器 */}
      <div
        className="absolute top-0 left-0 w-full h-full transform-origin-top-left pointer-events-none"
        style={{
          transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {/* 节点连线层 */}
        <Connections
          connections={connections}
          nodes={nodes}
          onDeleteConnection={handleDeleteConnection}
        />

        {/* 节点卡片层 */}
        <div className="absolute top-0 left-0 pointer-events-auto">
          {nodes.map((node) => (
            <NodeCard
              key={node.id}
              node={node}
              selected={selectedNodeId === node.id}
              onSelect={handleSelectNode}
              onUpdate={handleUpdateNode}
              onDelete={handleDeleteNode}
              scale={viewport.scale}
              activeTool={activeTool}
              onStartConnect={handleStartConnect}
              isConnectSource={connectSourceId === node.id}
            />
          ))}
        </div>
      </div>

      {/* 悬浮主操作条 */}
      <Toolbar
        activeTool={activeTool}
        setActiveTool={(tool) => {
          setActiveTool(tool);
          if (tool !== 'connect') setConnectSourceId(null);
        }}
        onAddNode={handleAddNode}
        onClear={handleClearCanvas}
        scale={viewport.scale}
        onZoomIn={() => setViewport((p) => ({ ...p, scale: Math.min(p.scale * 1.25, 4) }))}
        onZoomOut={() => setViewport((p) => ({ ...p, scale: Math.max(p.scale * 0.8, 0.15) }))}
        onResetView={() => setViewport({ x: 50, y: 50, scale: 1 })}
        connectSource={connectSourceId}
        onCancelConnect={() => setConnectSourceId(null)}
      />
    </div>
  );
}
