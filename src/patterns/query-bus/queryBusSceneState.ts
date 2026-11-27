import type { PatternRecording } from '../../simulation/types.ts'
import type {
  QueryBusEvent,
  QueryBusResult,
  QueryBusSceneState,
  QueryBusSnapshot,
} from './types.ts'

export function projectQueryBusScene(
  recording: PatternRecording<QueryBusEvent, QueryBusSnapshot>,
  cursor: number,
): QueryBusSceneState {
  const end = Math.min(Math.max(0, cursor), recording.timeline.events.length)
  let state: QueryBusSceneState = {
    lastResult: recording.initialSnapshot.lastResult,
    history: [],
    activeComponentIds: [],
  }

  for (let index = 0; index < end; index += 1) {
    const event = recording.timeline.events[index]
    if (event) {
      state = applyQueryBusEvent(state, event)
    }
  }
  return state
}

function applyQueryBusEvent(
  state: QueryBusSceneState,
  event: QueryBusEvent,
): QueryBusSceneState {
  const lastResult = event.payload.kind === 'QueryResultReceived'
    ? toQueryBusResult(event.payload)
    : state.lastResult

  return {
    ...state,
    lastResult,
    currentEvent: event,
    history: [...state.history, event],
    activeComponentIds: event.subjectIds,
  }
}

function toQueryBusResult(
  fact: Extract<QueryBusEvent['payload'], { kind: 'QueryResultReceived' }>,
): QueryBusResult | null {
  if (typeof fact.result !== 'string') {
    return null
  }
  if (fact.query.type === 'GetItemColorQuery') {
    return { label: 'color', value: fact.result }
  }
  if (fact.query.type === 'GetItemShapeQuery') {
    return { label: 'shape', value: fact.result }
  }
  return null
}
