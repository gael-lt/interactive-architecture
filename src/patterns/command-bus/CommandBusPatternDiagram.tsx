import {
  ArchitecturePatternDiagram,
  type PatternConfig, type PatternEdgeDescriptor,
} from '../ArchitecturePatternDiagram.tsx';
import {ChangeShapeHandler} from './ChangeShapeHandler.tsx';
import {ChangeShapeHandlerNode} from './ChangeShapeHandlerNode.tsx';
import {ChangeColorHandler} from './ChangeColorHandler.tsx';
import {ChangeColorHandlerNode} from './ChangeColorHandlerNode.tsx';
import {CommandBus} from './CommandBus.tsx';
import {CommandBusClient} from './CommandBusClient.tsx';
import {CommandBusClientNode} from './CommandBusClientNode.tsx';
import {CommandBusNode} from './CommandBusNode.tsx';
import {commandBusPatternIntro} from './CommandBusPatternIntro.tsx';
import type {ArchitectureComponent} from "../ArchitectureComponent.ts";

const nodeTypes = {
  CommandBusClient: CommandBusClientNode,
  CommandBus: CommandBusNode,
  ChangeShapeHandler: ChangeShapeHandlerNode,
  ChangeColorHandler: ChangeColorHandlerNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
  const changeShape = new ChangeShapeHandler(context);
  const changeColor = new ChangeColorHandler(context);
  const commandBus = new CommandBus(context);
  commandBus.register(changeShape);
  commandBus.register(changeColor);
  const client = new CommandBusClient(context, commandBus);

  return {
    components: [client, commandBus, changeShape, changeColor] as ArchitectureComponent[],
    edges: [
      {source: client, target: commandBus},
      {source: commandBus, target: changeShape},
      {source: commandBus, target: changeColor},
    ] as PatternEdgeDescriptor[],
  };
};

const config: PatternConfig = {
  nodeTypes,
  createPattern,
  intro: commandBusPatternIntro,
};

export function CommandBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />;
}
