import { GetItemColorHandler } from '../../domain/query-bus/GetItemColorHandler.ts'
import { GetItemColorQuery } from '../../domain/query-bus/GetItemColorQuery.ts'
import { GetItemShapeHandler } from '../../domain/query-bus/GetItemShapeHandler.ts'
import { GetItemShapeQuery } from '../../domain/query-bus/GetItemShapeQuery.ts'
import { QueryBus } from '../../domain/query-bus/QueryBus.ts'
import { QueryBusClient } from '../../domain/query-bus/QueryBusClient.ts'
import type { QueryBusFactObserver } from '../../domain/query-bus/types.ts'
import type { PatternAction } from '../types.ts'
import {
  queryBusComponentIds,
  type QueryBusGraph,
  type QueryBusSnapshot,
} from './types.ts'

const DETERMINISTIC_RANDOM_VALUE = 0.5

export function createQueryBusGraph(observe: QueryBusFactObserver): QueryBusGraph {
  const bus = new QueryBus(observe)
  const colorHandler = new GetItemColorHandler(() => DETERMINISTIC_RANDOM_VALUE)
  const shapeHandler = new GetItemShapeHandler(() => DETERMINISTIC_RANDOM_VALUE)
  bus.register(colorHandler)
  bus.register(shapeHandler)
  const client = new QueryBusClient(bus, observe)

  return {
    client,
    bus,
    colorHandler,
    shapeHandler,
    components: [
      { id: queryBusComponentIds.client, type: 'QueryBusClient' },
      { id: queryBusComponentIds.bus, type: 'QueryBus' },
      { id: queryBusComponentIds.colorHandler, type: 'GetItemColorHandler' },
      { id: queryBusComponentIds.shapeHandler, type: 'GetItemShapeHandler' },
    ],
    edges: [
      {
        id: 'query-bus-client-to-bus',
        source: queryBusComponentIds.client,
        target: queryBusComponentIds.bus,
      },
      {
        id: 'query-bus-to-color-handler',
        source: queryBusComponentIds.bus,
        target: queryBusComponentIds.colorHandler,
      },
      {
        id: 'query-bus-to-shape-handler',
        source: queryBusComponentIds.bus,
        target: queryBusComponentIds.shapeHandler,
      },
    ],
  }
}

export const queryBusActions = {
  getColor: {
    execute: async (graph: QueryBusGraph) => {
      await graph.client.ask(new GetItemColorQuery('item-1'))
    },
  } satisfies PatternAction<QueryBusGraph>,
  getShape: {
    execute: async (graph: QueryBusGraph) => {
      await graph.client.ask(new GetItemShapeQuery('item-1'))
    },
  } satisfies PatternAction<QueryBusGraph>,
}

export function captureQueryBusSnapshot(): QueryBusSnapshot {
  return { lastResult: null }
}
