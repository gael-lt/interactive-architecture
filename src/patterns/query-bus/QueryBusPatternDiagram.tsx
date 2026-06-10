import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../ArchitecturePatternDiagram.tsx';
import {GetItemHandler} from './GetItemHandler.tsx';
import {GetItemHandlerNode} from './GetItemHandlerNode.tsx';
import {QueryBus} from './QueryBus.tsx';
import {QueryBusClient} from './QueryBusClient.tsx';
import {QueryBusClientNode} from './QueryBusClientNode.tsx';
import {QueryBusNode} from './QueryBusNode.tsx';
import {queryBusPatternIntro} from './QueryBusPatternIntro.tsx';

const nodeTypes = {
  QueryBusClient: QueryBusClientNode,
  QueryBus: QueryBusNode,
  GetItemHandler: GetItemHandlerNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
  const getItemHandler = new GetItemHandler(context);
  const queryBus = new QueryBus(context);
  queryBus.register(getItemHandler);
  const client = new QueryBusClient(context, queryBus);

  return {
    components: [client, queryBus, getItemHandler],
    edges: [
      {source: client, target: queryBus, return: false},
      {source: queryBus, target: getItemHandler, return: false},
      {source: getItemHandler, target: queryBus, return: true},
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
