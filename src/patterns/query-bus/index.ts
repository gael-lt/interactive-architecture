import type { QueryBusFact } from '../../domain/query-bus/types.ts'
import type { PatternDefinition } from '../types.ts'
import { adaptQueryBusFacts } from './queryBusAdapter.ts'
import {
  captureQueryBusSnapshot,
  createQueryBusGraph,
} from './queryBusScenario.ts'
import { projectQueryBusScene } from './queryBusSceneState.ts'
import type {
  QueryBusEvent,
  QueryBusGraph,
  QueryBusSceneState,
  QueryBusSnapshot,
} from './types.ts'

export const queryBusDefinition: PatternDefinition<
  QueryBusGraph,
  QueryBusFact,
  QueryBusEvent,
  QueryBusSnapshot,
  QueryBusSceneState
> = {
  createGraph: createQueryBusGraph,
  captureInitialSnapshot: captureQueryBusSnapshot,
  adapt: adaptQueryBusFacts,
  project: projectQueryBusScene,
}

export { queryBusActions } from './queryBusScenario.ts'
export { getQueryBusExplanation } from './queryBusExplanations.tsx'
export type { QueryBusEvent, QueryBusSceneState } from './types.ts'
