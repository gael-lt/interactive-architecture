import {type NodeTypes, type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {type DiagramEdge, useAnimatedEdge} from '../components/DiagramEdge.ts';
import {useElkLayout} from '../components/useElkLayout.ts';
import {ExecutionContext} from './ExecutionContext.ts';
import {ArchitectureComponent} from './ArchitectureComponent.ts';
import {ExplainTooltip} from './ExplainTooltip.tsx';
import {DetailPanel} from './DetailPanel.tsx';
import styles from './PatternDiagram.module.css';
import {type ReactNode, useMemo, useState, useSyncExternalStore} from "react";

export type PatternEdgeDescriptor = {
  source: ArchitectureComponent;
  target: ArchitectureComponent;
  return: boolean;
};

export type PatternConfig = {
  nodeTypes: NodeTypes;
  createPattern: (context: ExecutionContext) => {
    components: ArchitectureComponent[];
    edges: PatternEdgeDescriptor[];
  };
  intro: ReactNode;
};

function buildNodes(components: ArchitectureComponent[]): Node<{model: ArchitectureComponent}>[] {
  return components.map((component) => ({
    id: component.componentName(),
    type: component.componentName(),
    position: {x: 0, y: 0},
    data: {model: component},
  }));
}

function buildEdges(edges: PatternEdgeDescriptor[]): Edge<DiagramEdge>[] {
  return edges.map((edge) => ({
    id: `${edge.source.componentName()}-to-${edge.target.componentName()}`,
    source: edge.source.componentName(),
    target: edge.target.componentName(),
    sourceHandle: edge.return ? "backward-source" : "forward-source",
    targetHandle: edge.return ? "backward-target" : "forward-target",
    data: {color: 'white'},
  }));
}

function Inner({config}: {config: PatternConfig}) {
  const {context, initialNodes, initialEdges} = useMemo(() => {
    const ctx = new ExecutionContext();
    const {components, edges} = config.createPattern(ctx);
    return {
      context: ctx,
      initialNodes: buildNodes(components),
      initialEdges: buildEdges(edges),
    };
  }, [config]);

  const {nodes, edges, onNodesChange, onEdgesChange, laidOut} = useElkLayout(initialNodes, initialEdges);
  const {pausedNodeId} = useSyncExternalStore(context.subscribe, context.getState);
  const animatedEdges = useAnimatedEdge(edges as Edge<DiagramEdge>[], pausedNodeId);

  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => setCollapsed((value) => !value);

  return (
    <div className={styles.diagramRow}>
      <div className={styles.diagramPane}>
        <ReactFlow
          nodes={nodes}
          edges={animatedEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={config.nodeTypes}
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
      <DetailPanel context={context} collapsed={collapsed} onToggle={toggleCollapsed} intro={config.intro} />
    </div>
  );
}

export function ArchitecturePatternDiagram({config}: {config: PatternConfig}) {
  return (
    <ReactFlowProvider>
      <Inner config={config} />
    </ReactFlowProvider>
  );
}
