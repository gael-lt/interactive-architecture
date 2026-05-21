// src/components/PatternDiagram.tsx
import { ReactFlow, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { TerminalNode, type TerminalNodeData } from './TerminalNode';
import { TerminalEdge, type TerminalEdgeData } from './TerminalEdge';
import styles from './PatternDiagram.module.css';

const nodeTypes = { terminal: TerminalNode };
const edgeTypes = { terminal: TerminalEdge };

const DEMO_NODES: Node<TerminalNodeData>[] = [
  {
    id: 'client',
    type: 'terminal',
    position: { x: 60, y: 120 },
    data: { typeLabel: 'CLIENT', name: 'dispatch(cmd)', accent: 'cyan', active: true },
  },
  {
    id: 'bus',
    type: 'terminal',
    position: { x: 280, y: 120 },
    data: { typeLabel: 'COMMAND BUS', name: 'route(command)', accent: 'cyan', active: false },
  },
  {
    id: 'handler-a',
    type: 'terminal',
    position: { x: 500, y: 60 },
    data: { typeLabel: 'HANDLER', name: 'OrderHandler', accent: 'violet', active: false },
  },
  {
    id: 'handler-b',
    type: 'terminal',
    position: { x: 500, y: 200 },
    data: { typeLabel: 'HANDLER', name: 'PaymentHandler', accent: 'violet', active: false },
  },
];

const DEMO_EDGES: Edge<TerminalEdgeData>[] = [
  {
    id: 'e-client-bus',
    source: 'client',
    target: 'bus',
    type: 'terminal',
    data: { accent: 'cyan', active: true },
  },
  {
    id: 'e-bus-handler-a',
    source: 'bus',
    target: 'handler-a',
    type: 'terminal',
    data: { accent: 'violet', active: false },
  },
  {
    id: 'e-bus-handler-b',
    source: 'bus',
    target: 'handler-b',
    type: 'terminal',
    data: { accent: 'violet', active: false },
  },
];

export function PatternDiagram() {
  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        defaultNodes={DEMO_NODES}
        defaultEdges={DEMO_EDGES}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        panOnDrag
        zoomOnScroll
        proOptions={{ hideAttribution: true }}
      />
    </div>
  );
}
