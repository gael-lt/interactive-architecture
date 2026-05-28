import {useMemo, useSyncExternalStore} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './CommandBusPatternDiagram.module.css';
import {ChangeShapeHandler} from './ChangeShapeHandler.ts';
import {ChangeColorHandler} from './ChangeColorHandler.ts';
import {CommandBus} from './CommandBus.ts';
import {CommandBusClient} from './CommandBusClient.ts';
import {ExecutionContext} from './ExecutionContext.ts';
import {ExplainTooltip} from './ExplainTooltip.tsx';
import {CommandBusClientNode, type CommandBusClientNodeData} from './CommandBusClientNode.tsx';
import {CommandBusNode, type CommandBusNodeData} from './CommandBusNode.tsx';
import {ChangeShapeHandlerNode, type ChangeShapeHandlerNodeData} from './ChangeShapeHandlerNode.tsx';
import {ChangeColorHandlerNode, type ChangeColorHandlerNodeData} from './ChangeColorHandlerNode.tsx';
import {useElkLayout} from '../../components/useElkLayout.ts';

const nodeTypes = {
  commandBusClient: CommandBusClientNode,
  commandBus: CommandBusNode,
  changeShapeHandler: ChangeShapeHandlerNode,
  changeColorHandler: ChangeColorHandlerNode,
};

type DiagramNodeData =
  | CommandBusClientNodeData
  | CommandBusNodeData
  | ChangeShapeHandlerNodeData
  | ChangeColorHandlerNodeData;

type EdgeColors = {focused: string; muted: string};

function CommandBusPatternDiagramInner() {
  const {context, initialNodes, initialEdges} = useMemo(() => {
    const context = new ExecutionContext();
    const changeShape = new ChangeShapeHandler(context);
    const changeColor = new ChangeColorHandler(context);
    const commandBus = new CommandBus(context);
    commandBus.register(changeShape);
    commandBus.register(changeColor);
    const client = new CommandBusClient(context, commandBus);

    const initialNodes: Node<DiagramNodeData>[] = [
      {
        id: client.nodeId,
        type: 'commandBusClient',
        position: {x: 0, y: 0},
        data: {client},
      },
      {
        id: commandBus.nodeId,
        type: 'commandBus',
        position: {x: 0, y: 0},
        data: {commandBus},
      },
      {
        id: changeShape.nodeId,
        type: 'changeShapeHandler',
        position: {x: 0, y: 0},
        data: {handler: changeShape},
      },
      {
        id: changeColor.nodeId,
        type: 'changeColorHandler',
        position: {x: 0, y: 0},
        data: {handler: changeColor},
      },
    ];

    const initialEdges: Edge<EdgeColors>[] = [
      {
        id: 'client-to-commandBus',
        source: 'client',
        target: 'commandBus',
        data: {focused: 'var(--cyan)', muted: 'var(--cyan-muted)'},
      },
      {
        id: 'commandBus-to-changeShapeHandler',
        source: 'commandBus',
        target: 'changeShapeHandler',
        data: {focused: 'var(--violet)', muted: 'var(--violet-muted)'},
      },
      {
        id: 'commandBus-to-changeColorHandler',
        source: 'commandBus',
        target: 'changeColorHandler',
        data: {focused: 'var(--violet)', muted: 'var(--violet-muted)'},
      },
    ];

    return {context, initialNodes, initialEdges};
  }, []);

  const {nodes, edges, onNodesChange, onEdgesChange, laidOut} = useElkLayout(initialNodes, initialEdges);
  const {pausedNodeId} = useSyncExternalStore(context.subscribe, context.getState);

  const animatedEdges = useMemo(
    () =>
      edges.map(edge => {
        const focused = pausedNodeId !== null && (edge.source === pausedNodeId || edge.target === pausedNodeId);
        const colors = edge.data as EdgeColors;
        return {
          ...edge,
          animated: focused,
          style: {strokeDasharray: '5 5', stroke: focused ? colors.focused : colors.muted},
        };
      }),
    [edges, pausedNodeId],
  );

  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        nodes={nodes}
        edges={animatedEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={{selectable: false}}
        fitView
        zoomOnScroll
        nodesDraggable={false}
        proOptions={{hideAttribution: true}}
        className={laidOut ? styles.diagram : `${styles.diagram} ${styles.diagramHidden}`}
      >
        <ExplainTooltip context={context} />
      </ReactFlow>
    </div>
  );
}

export function CommandBusPatternDiagram() {
  return (
    <ReactFlowProvider>
      <CommandBusPatternDiagramInner />
    </ReactFlowProvider>
  );
}
