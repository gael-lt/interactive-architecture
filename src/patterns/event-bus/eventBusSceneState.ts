import type { PatternRecording } from '../../simulation/types.ts'
import type {
  EventBusEvent,
  EventBusSceneState,
  EventBusSnapshot,
} from './types.ts'

export function projectEventBusScene(
  recording: PatternRecording<EventBusEvent, EventBusSnapshot>,
  cursor: number,
): EventBusSceneState {
  const end = Math.min(Math.max(0, cursor), recording.timeline.events.length)
  let state: EventBusSceneState = {
    completedSubscriberIds: recording.initialSnapshot.completedSubscriberIds,
    history: [],
    activeComponentIds: [],
  }

  for (let index = 0; index < end; index += 1) {
    const event = recording.timeline.events[index]
    if (event) {
      state = applyEventBusEvent(state, event)
    }
  }
  return state
}

function applyEventBusEvent(
  state: EventBusSceneState,
  event: EventBusEvent,
): EventBusSceneState {
  const completedSubscriberIds = event.payload.kind === 'SubscriberDelivered'
    ? [...state.completedSubscriberIds, event.payload.subscriberId]
    : state.completedSubscriberIds

  return {
    ...state,
    completedSubscriberIds,
    currentEvent: event,
    history: [...state.history, event],
    activeComponentIds: event.subjectIds,
  }
}
