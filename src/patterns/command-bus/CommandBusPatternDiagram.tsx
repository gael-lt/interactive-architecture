import {useMemo, useState, useSyncExternalStore} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from '../PatternDiagram.module.css';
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
  CommandBusClient: CommandBusClientNode,
  CommandBus: CommandBusNode,
  ChangeShapeHandler: ChangeShapeHandlerNode,
  ChangeColorHandler: ChangeColorHandlerNode,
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
        id: client.componentName(),
        type: client.componentName(),
        position: {x: 0, y: 0},
        data: {model: client},
      },
      {
        id: commandBus.componentName(),
        type: commandBus.componentName(),
        position: {x: 0, y: 0},
        data: {model: commandBus},
      },
      {
        id: changeShape.componentName(),
        type: changeShape.componentName(),
        position: {x: 0, y: 0},
        data: {model: changeShape},
      },
      {
        id: changeColor.componentName(),
        type: changeColor.componentName(),
        position: {x: 0, y: 0},
        data: {model: changeColor},
      },
    ];

    const initialEdges: Edge<DiagramEdge>[] = [
      {
        id: `${client.componentName()}-to-${commandBus.componentName()}`,
        source: client.componentName(),
        target: commandBus.componentName(),
        data: {color: 'client-color'},
      },
      {
        id: `${commandBus.componentName()}-to-${changeShape.componentName()}`,
        source: commandBus.componentName(),
        target: changeShape.componentName(),
        data: {color: 'commandBus-color'},
      },
      {
        id: `${commandBus.componentName()}-to-${changeColor.componentName()}`,
        source: commandBus.componentName(),
        target: changeColor.componentName(),
        data: {color: 'commandBus-color'},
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
