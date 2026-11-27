import type { ItemEntity } from '../../domain/transaction-script/Database.ts'
import type { PatternRecording } from '../../simulation/types.ts'
import type {
  TransactionScriptEvent,
  TransactionScriptResult,
  TransactionScriptSceneState,
  TransactionScriptSnapshot,
} from './types.ts'

export function projectTransactionScriptScene(
  recording: PatternRecording<TransactionScriptEvent, TransactionScriptSnapshot>,
  cursor: number,
): TransactionScriptSceneState {
  const end = Math.min(Math.max(0, cursor), recording.timeline.events.length)
  let state: TransactionScriptSceneState = {
    items: recording.initialSnapshot.items.map((item) => ({ ...item })),
    lastResult: recording.initialSnapshot.lastResult,
    history: [],
    activeComponentIds: [],
  }

  for (let index = 0; index < end; index += 1) {
    const event = recording.timeline.events[index]
    if (event) {
      state = applyTransactionScriptEvent(state, event)
    }
  }
  return state
}

function applyTransactionScriptEvent(
  state: TransactionScriptSceneState,
  event: TransactionScriptEvent,
): TransactionScriptSceneState {
  return {
    items: getItems(state.items, event),
    lastResult: getLastResult(state.lastResult, event),
    currentEvent: event,
    history: [...state.history, event],
    activeComponentIds: event.subjectIds,
  }
}

function getItems(
  items: readonly ItemEntity[],
  event: TransactionScriptEvent,
): readonly ItemEntity[] {
  if (event.payload.kind !== 'ItemSaved') {
    return items
  }

  const rows = new Map(items.map((item) => [item.id, item]))
  rows.set(event.payload.item.id, { ...event.payload.item })
  return Array.from(rows.values())
}

function getLastResult(
  lastResult: TransactionScriptResult | null,
  event: TransactionScriptEvent,
): TransactionScriptResult | null {
  if (event.payload.kind === 'UpdateCompleted') {
    return null
  }
  if (event.payload.kind !== 'ReadCompleted') {
    return lastResult
  }
  if (!event.payload.item) {
    return { status: 'not-found' }
  }
  return { status: 'found', item: { ...event.payload.item } }
}
