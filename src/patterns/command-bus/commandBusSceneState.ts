import type { PatternRecording } from '../../simulation/types.ts'
import type {
  CommandBusEvent,
  CommandBusSceneState,
  CommandBusSnapshot,
} from './types.ts'

export function projectCommandBusScene(
  recording: PatternRecording<CommandBusEvent, CommandBusSnapshot>,
  cursor: number,
): CommandBusSceneState {
  const end = Math.min(Math.max(0, cursor), recording.timeline.events.length)
  let state: CommandBusSceneState = {
    completedHandlerIds: recording.initialSnapshot.completedHandlerIds,
    history: [],
    activeComponentIds: [],
  }

  for (let index = 0; index < end; index += 1) {
    const event = recording.timeline.events[index]
    if (event) {
      state = applyCommandBusEvent(state, event)
    }
  }
  return state
}

function applyCommandBusEvent(
  state: CommandBusSceneState,
  event: CommandBusEvent,
): CommandBusSceneState {
  const completedHandlerIds = event.payload.kind === 'CommandHandled'
    ? [...state.completedHandlerIds, event.payload.handlerId]
    : state.completedHandlerIds

  return {
    ...state,
    completedHandlerIds,
    currentEvent: event,
    history: [...state.history, event],
    activeComponentIds: event.subjectIds,
  }
}
