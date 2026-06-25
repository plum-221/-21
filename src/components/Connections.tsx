import React from 'react';
import { CanvasNode, Connection } from '../types';

interface ConnectionsProps {
  connections: Connection[];
  nodes: CanvasNode[];
  onDeleteConnection: (id: string) => void;
}

export const Connections: React.FC<ConnectionsProps> = ({
  connections,
  nodes,
  onDeleteConnection,
}) => {
  const nodeMap = React.useMemo(() => {
    const map = new Map<string, CanvasNode>();
    nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [nodes]);

  // 计算两个节点中心连线交于卡片边缘的位置
  const getCenterPoint = (node: CanvasNode) => {
    return {
      x: node.x + node.width / 2,
      y: node.y + node.height / 2,
    };
  };

  return (
    <svg className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none z-10">
      <defs>
        <marker
          id="arrowhead"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400" />
        </marker>
        <marker
          id="arrowhead-hover"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
        </marker>
      </defs>

      {connections.map((conn) => {
        const fromNode = nodeMap.get(conn.from);
        const toNode = nodeMap.get(conn.to);

        if (!fromNode || !toNode) return null;

        const p1 = getCenterPoint(fromNode);
        const p2 = getCenterPoint(toNode);

        // 计算控制点生成平滑的 S 型或贝塞尔曲线
        const dx = Math.abs(p2.x - p1.x);
        const dy = Math.abs(p2.y - p1.y);
        const curveOffset = Math.max(dx, dy) * 0.35;

        const d = `M ${p1.x} ${p1.y} C ${p1.x + curveOffset} ${p1.y}, ${p2.x - curveOffset} ${p2.y}, ${p2.x} ${p2.y}`;

        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;

        return (
          <g key={conn.id} className="group pointer-events-auto cursor-pointer">
            {/* 增加点击感应区域宽度的透明线条 */}
            <path
              d={d}
              fill="none"
              stroke="transparent"
              strokeWidth="16"
              onClick={() => onDeleteConnection(conn.id)}
            />
            {/* 实际渲染的线条 */}
            <path
              d={d}
              fill="none"
              className="stroke-slate-400/80 group-hover:stroke-rose-500 transition-colors"
              strokeWidth="2.5"
              strokeDasharray="4 2"
              markerEnd="url(#arrowhead)"
            />
            {/* 悬浮时显示的断开连接提示小按钮 */}
            <g
              transform={`translate(${midX}, ${midY})`}
              onClick={() => onDeleteConnection(conn.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <circle r="10" className="fill-rose-500 shadow-md" />
              <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </svg>
  );
};
