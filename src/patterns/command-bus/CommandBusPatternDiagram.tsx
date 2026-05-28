import {useMemo} from 'react';
import {type Edge, type Node, ReactFlow} from '@xyflow/react';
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

export function CommandBusPatternDiagram() {
  const {context, nodes, edges} = useMemo(() => {
    const context = new ExecutionContext();
    const changeShape = new ChangeShapeHandler(context);
    const changeColor = new ChangeColorHandler(context);
    const commandBus = new CommandBus(context);
    commandBus.register(changeShape);
    commandBus.register(changeColor);
    const client = new CommandBusClient(context, commandBus);

    const nodes: Node<DiagramNodeData>[] = [
      {
        id: client.nodeId,
        type: 'commandBusClient',
        position: {x: 0, y: 80},
        data: {client},
      },
      {
        id: commandBus.nodeId,
        type: 'commandBus',
        position: {x: 260, y: 90},
        data: {commandBus},
      },
      {
        id: changeShape.nodeId,
        type: 'changeShapeHandler',
        position: {x: 540, y: 20},
        data: {handler: changeShape},
      },
      {
        id: changeColor.nodeId,
        type: 'changeColorHandler',
        position: {x: 540, y: 160},
        data: {handler: changeColor},
      },
    ];

    const edges: Edge[] = [
      {
        id: 'client-to-commandBus',
        source: 'client',
        target: 'commandBus',
      },
      {
        id: 'commandBus-to-changeShapeHandler',
        source: 'commandBus',
        target: 'changeShapeHandler',
      },
      {
        id: 'commandBus-to-changeColorHandler',
        source: 'commandBus',
        target: 'changeColorHandler',
      },
    ];

    return {context, nodes, edges};
  }, []);

  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        defaultNodes={nodes}
        defaultEdges={edges}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={{style: {strokeDasharray: '4 4'}, selectable: false}}
        fitView
        zoomOnScroll
        nodesDraggable={false}
        proOptions={{hideAttribution: true}}
      >
        <ExplainTooltip context={context} />
      </ReactFlow>
    </div>
  );
}
