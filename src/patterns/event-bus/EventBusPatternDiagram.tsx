import {
  ArchitecturePatternDiagram,
  type PatternConfig,
  type PatternEdgeDescriptor
} from '../ArchitecturePatternDiagram.tsx';
import {EventBus} from './EventBus.tsx';
import {EventBusClient} from './EventBusClient.tsx';
import {EventBusClientNode} from './EventBusClientNode.tsx';
import {EventBusNode} from './EventBusNode.tsx';
import {WhenColorHasChangedDoSomething} from './WhenColorHasChangedDoSomething.tsx';
import {WhenColorHasChangedDoSomethingNode} from './WhenColorHasChangedDoSomethingNode.tsx';
import {WhenShapeHasChangedDoSomething} from './WhenShapeHasChangedDoSomething.tsx';
import {WhenShapeHasChangedDoSomethingNode} from './WhenShapeHasChangedDoSomethingNode.tsx';
import {WhenShapeHasChangedDoSomethingElse} from './WhenShapeHasChangedDoSomethingElse.tsx';
import {WhenShapeHasChangedDoSomethingElseNode} from './WhenShapeHasChangedDoSomethingElseNode.tsx';
import {eventPatternIntro} from './EventBusPatternIntro.tsx';
import type {ArchitectureComponent} from "../ArchitectureComponent.ts";

const nodeTypes = {
  EventBusClient: EventBusClientNode,
  EventBus: EventBusNode,
  WhenColorHasChangedDoSomething: WhenColorHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomething: WhenShapeHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomethingElse: WhenShapeHasChangedDoSomethingElseNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
  const eventBus = new EventBus(context);
  const whenColorHasChangedDoSomething = new WhenColorHasChangedDoSomething(context);
  eventBus.register(whenColorHasChangedDoSomething);
  const whenShapeHasChangedDoSomething = new WhenShapeHasChangedDoSomething(context);
  eventBus.register(whenShapeHasChangedDoSomething);
  const whenShapeHasChangedDoSomethingElse = new WhenShapeHasChangedDoSomethingElse(context);
  eventBus.register(whenShapeHasChangedDoSomethingElse);
  const client = new EventBusClient(context, eventBus);

  return {
    components: [
      client,
      eventBus,
      whenColorHasChangedDoSomething,
      whenShapeHasChangedDoSomething,
      whenShapeHasChangedDoSomethingElse,
    ] as ArchitectureComponent[],
    edges: [
      {source: client, target: eventBus},
      {source: eventBus, target: whenShapeHasChangedDoSomething},
      {source: eventBus, target: whenShapeHasChangedDoSomethingElse},
      {source: eventBus, target: whenColorHasChangedDoSomething},
    ] as PatternEdgeDescriptor[],
  };
};

const config: PatternConfig = {
  nodeTypes,
  createPattern,
  intro: eventPatternIntro,
};

export function EventBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />;
}
