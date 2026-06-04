import {useMemo, useState, useSyncExternalStore} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './CommandBusPatternDiagram.module.css';
import {ChangeShapeHandler} from './ChangeShapeHandler.tsx';
import {ChangeColorHandler} from './ChangeColorHandler.tsx';
import {CommandBus} from './CommandBus.tsx';
import {CommandBusClient} from './CommandBusClient.tsx';
import {ExecutionContext} from '../ExecutionContext.ts';
import {ExplainTooltip} from '../ExplainTooltip.tsx';
import {DetailPanel} from '../DetailPanel.tsx';
import {CommandBusClientNode, type CommandBusClientNodeData} from './CommandBusClientNode.tsx';
import {CommandBusNode, type CommandBusNodeData} from './CommandBusNode.tsx';
import {ChangeShapeHandlerNode, type ChangeShapeHandlerNodeData} from './ChangeShapeHandlerNode.tsx';
import {ChangeColorHandlerNode, type ChangeColorHandlerNodeData} from './ChangeColorHandlerNode.tsx';
import {useElkLayout} from '../../components/useElkLayout.ts';
import {type DiagramEdge, useAnimatedEdge} from '../../components/DiagramEdge.ts';
import {commandBusPatternIntro} from './CommandBusPatternIntro.tsx';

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

    const initialEdges: Edge<DiagramEdge>[] = [
      {
        id: 'client-to-commandBus',
        source: 'client',
        target: 'commandBus',
        data: {color: 'cyan'},
      },
      {
        id: 'commandBus-to-changeShapeHandler',
        source: 'commandBus',
        target: 'changeShapeHandler',
        data: {color: 'violet'},
      },
      {
        id: 'commandBus-to-changeColorHandler',
        source: 'commandBus',
        target: 'changeColorHandler',
        data: {color: 'violet'},
      },
    ];

    return {context, initialNodes, initialEdges};
  }, []);

  const {nodes, edges, onNodesChange, onEdgesChange, laidOut} = useElkLayout(initialNodes, initialEdges);
  const {pausedNodeId} = useSyncExternalStore(context.subscribe, context.getState);
  const animatedEdges = useAnimatedEdge(edges as Edge<DiagramEdge>[], pausedNodeId);

  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => setCollapsed(value => !value);

  return (
    <div className={styles.diagramRow}>
      <div className={styles.diagramPane}>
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
      <DetailPanel context={context} collapsed={collapsed} onToggle={toggleCollapsed} intro={commandBusPatternIntro} />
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
