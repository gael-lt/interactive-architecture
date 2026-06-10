import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../ArchitecturePatternDiagram.tsx';
import {GetItemColorHandler} from './GetItemColorHandler.tsx';
import {GetItemColorHandlerNode} from './GetItemColorHandlerNode.tsx';
import {GetItemShapeHandler} from './GetItemShapeHandler.tsx';
import {GetItemShapeHandlerNode} from './GetItemShapeHandlerNode.tsx';
import {QueryBus} from './QueryBus.tsx';
import {QueryBusClient} from './QueryBusClient.tsx';
import {QueryBusClientNode} from './QueryBusClientNode.tsx';
import {QueryBusNode} from './QueryBusNode.tsx';
import {queryBusPatternIntro} from './QueryBusPatternIntro.tsx';

const nodeTypes = {
  QueryBusClient: QueryBusClientNode,
  QueryBus: QueryBusNode,
  GetItemColorHandler: GetItemColorHandlerNode,
  GetItemShapeHandler: GetItemShapeHandlerNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
  const getItemColorHandler = new GetItemColorHandler(context);
  const getItemShapeHandler = new GetItemShapeHandler(context);
  const queryBus = new QueryBus(context);
  queryBus.register(getItemColorHandler);
  queryBus.register(getItemShapeHandler);
  const client = new QueryBusClient(context, queryBus);

  return {
    components: [client, queryBus, getItemColorHandler, getItemShapeHandler],
    edges: [
      {source: client, target: queryBus, return: false},
      {source: queryBus, target: getItemColorHandler, return: false},
      {source: queryBus, target: getItemShapeHandler, return: false},
      {source: getItemColorHandler, target: queryBus, return: true},
      {source: getItemShapeHandler, target: queryBus, return: true},
    ],
  };
};

const config: PatternConfig = {
  nodeTypes,
  createPattern,
  intro: queryBusPatternIntro,
};

export function QueryBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />;
}
