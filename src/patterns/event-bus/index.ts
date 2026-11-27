import type { EventBusFact } from '../../domain/event-bus/types.ts'
import type { PatternDefinition } from '../types.ts'
import { adaptEventBusFacts } from './eventBusAdapter.ts'
import {
  captureEventBusSnapshot,
  createEventBusGraph,
} from './eventBusScenario.ts'
import { projectEventBusScene } from './eventBusSceneState.ts'
import type {
  EventBusEvent,
  EventBusGraph,
  EventBusSceneState,
  EventBusSnapshot,
} from './types.ts'

export const eventBusDefinition: PatternDefinition<
  EventBusGraph,
  EventBusFact,
  EventBusEvent,
  EventBusSnapshot,
  EventBusSceneState
> = {
  createGraph: createEventBusGraph,
  captureInitialSnapshot: captureEventBusSnapshot,
  adapt: adaptEventBusFacts,
  project: projectEventBusScene,
}

export { eventBusActions } from './eventBusScenario.ts'
export { getEventBusExplanation } from './eventBusExplanations.tsx'
export type { EventBusEvent, EventBusSceneState } from './types.ts'
