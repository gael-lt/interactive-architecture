import {useMemo, useState, useSyncExternalStore} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from '../PatternDiagram.module.css';
import {WhenShapeHasChangedDoSomething} from './WhenShapeHasChangedDoSomething.tsx';
import {WhenShapeHasChangedDoSomethingElse} from './WhenShapeHasChangedDoSomethingElse.tsx';
import {WhenColorHasChangedDoSomething} from './WhenColorHasChangedDoSomething.tsx';
import {EventBus} from './EventBus.tsx';
import {EventBusClient} from './EventBusClient.tsx';
import {ExecutionContext} from '../ExecutionContext.ts';
import {ExplainTooltip} from '../ExplainTooltip.tsx';
import {DetailPanel} from '../DetailPanel.tsx';
import {EventBusClientNode, type EventBusClientNodeData} from './EventBusClientNode.tsx';
import {EventBusNode, type EventBusNodeData} from './EventBusNode.tsx';
import {
  WhenColorHasChangedDoSomethingNode,
  type WhenColorHasChangedDoSomethingNodeData
} from './WhenColorHasChangedDoSomethingNode.tsx';
import {
  WhenShapeHasChangedDoSomethingNode,
  type WhenShapeHasChangedDoSomethingNodeData
} from './WhenShapeHasChangedDoSomethingNode.tsx';
import {
  WhenShapeHasChangedDoSomethingElseNode,
  type WhenShapeHasChangedDoSomethingElseNodeData
} from './WhenShapeHasChangedDoSomethingElseNode.tsx';
import {useElkLayout} from '../../components/useElkLayout.ts';
import {type DiagramEdge, useAnimatedEdge} from '../../components/DiagramEdge.ts';
import {eventPatternIntro} from './EventBusPatternIntro.tsx';

const nodeTypes = {
  EventBusClient: EventBusClientNode,
  EventBus: EventBusNode,
  WhenColorHasChangedDoSomething: WhenColorHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomething: WhenShapeHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomethingElse: WhenShapeHasChangedDoSomethingElseNode,
};

type DiagramNodeData =
  | EventBusClientNodeData
  | EventBusNodeData
  | WhenColorHasChangedDoSomethingNodeData
  | WhenShapeHasChangedDoSomethingNodeData
  | WhenShapeHasChangedDoSomethingElseNodeData;

function EventBusPatternDiagramInner() {
  const {context, initialNodes, initialEdges} = useMemo(() => {
    const context = new ExecutionContext();
    const eventBus = new EventBus(context);
    const whenColorHasChangedDoSomething = new WhenColorHasChangedDoSomething(context);
    eventBus.register(whenColorHasChangedDoSomething);
    const whenShapeHasChangedDoSomething = new WhenShapeHasChangedDoSomething(context);
    eventBus.register(whenShapeHasChangedDoSomething);
    const whenShapeHasChangedDoSomethingElse = new WhenShapeHasChangedDoSomethingElse(context);
    eventBus.register(whenShapeHasChangedDoSomethingElse);
    const client = new EventBusClient(context, eventBus);

    const initialNodes: Node<DiagramNodeData>[] = [
      {
        id: client.componentName(),
        type: client.componentName(),
        position: {x: 0, y: 0},
        data: {model: client},
      },
      {
        id: eventBus.componentName(),
        type:  eventBus.componentName(),
        position: {x: 0, y: 0},
        data: {model: eventBus},
      },
      {
        id: whenColorHasChangedDoSomething.componentName(),
        type: whenColorHasChangedDoSomething.componentName(),
        position: {x: 0, y: 0},
        data: {model: whenColorHasChangedDoSomething},
      },
      {
        id: whenShapeHasChangedDoSomething.componentName(),
        type: whenShapeHasChangedDoSomething.componentName(),
        position: {x: 0, y: 0},
        data: {model: whenShapeHasChangedDoSomething},
      },
      {
        id: whenShapeHasChangedDoSomethingElse.componentName(),
        type: whenShapeHasChangedDoSomethingElse.componentName(),
        position: {x: 0, y: 0},
        data: {model: whenShapeHasChangedDoSomethingElse},
      },
    ];

    const initialEdges: Edge<DiagramEdge>[] = [
      {
        id: `${client.componentName()}-to-${eventBus.componentName()}`,
        source: client.componentName(),
        target: eventBus.componentName(),
        data: {color: 'client-color'},
      },
      {
        id: `${eventBus.componentName()}-to-${whenShapeHasChangedDoSomething.componentName()}`,
        source: eventBus.componentName(),
        target: whenShapeHasChangedDoSomething.componentName(),
        data: {color: 'eventBus-color'},
      },
      {
        id: `${eventBus.componentName()}-to-${whenShapeHasChangedDoSomethingElse.componentName()}`,
        source: eventBus.componentName(),
        target: whenShapeHasChangedDoSomethingElse.componentName(),
        data: {color: 'eventBus-color'},
      },
      {
        id: `${eventBus.componentName()}-to-${whenColorHasChangedDoSomething.componentName()}`,
        source: eventBus.componentName(),
        target: whenColorHasChangedDoSomething.componentName(),
        data: {color: 'eventBus-color'},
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
      <DetailPanel context={context} collapsed={collapsed} onToggle={toggleCollapsed} intro={eventPatternIntro} />
    </div>
  );
}

export function EventBusPatternDiagram() {
  return (
    <ReactFlowProvider>
      <EventBusPatternDiagramInner />
    </ReactFlowProvider>
  );
}
