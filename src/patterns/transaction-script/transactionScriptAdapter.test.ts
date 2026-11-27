import { describe, expect, it } from 'vitest'
import type { TransactionScriptFact } from '../../domain/transaction-script/types.ts'
import { createTimeline } from '../../simulation/Timeline.ts'
import { adaptTransactionScriptFacts } from './transactionScriptAdapter.ts'
import {
  captureTransactionScriptSnapshot,
  createTransactionScriptGraph,
  transactionScriptActions,
} from './transactionScriptScenario.ts'
import { projectTransactionScriptScene } from './transactionScriptSceneState.ts'
import { transactionScriptComponentIds } from './types.ts'

async function recordUpdateAction() {
  const facts: TransactionScriptFact[] = []
  const graph = createTransactionScriptGraph((fact) => facts.push(fact))
  const initialSnapshot = captureTransactionScriptSnapshot(graph)
  await transactionScriptActions.updateItem('item-1', 'star', 'amber').execute(graph)
  const events = adaptTransactionScriptFacts(facts, {
    actionId: 'action-0',
    firstSequence: 0,
    startTime: 0,
  })
  return { events, timeline: createTimeline(events), initialSnapshot }
}

describe('transactionScriptAdapter', () => {
  it('records a validated update as stable semantic events', async () => {
    const { events, timeline } = await recordUpdateAction()

    expect(events.map((event) => event.kind)).toEqual([
      'UpdateRequested',
      'UpdateStarted',
      'UpdateValidated',
      'ItemSaved',
      'UpdateCompleted',
    ])
    expect(events.map((event) => event.time)).toEqual([0, 500, 1000, 1500, 2000])
    expect(events[3]?.subjectIds).toEqual([
      transactionScriptComponentIds.updateController,
      transactionScriptComponentIds.database,
    ])
    expect(events[4]?.causedBy).toBe(events[3]?.id)
    expect(timeline.end).toBe(2500)
  })

  it('projects persisted rows while preserving Map ordering and backward seeks', async () => {
    const { timeline, initialSnapshot } = await recordUpdateAction()
    const recording = { initialSnapshot, timeline, actionCount: 1 }

    const beforeSave = projectTransactionScriptScene(recording, 3)
    const completed = projectTransactionScriptScene(recording, 5)
    const backToBeforeSave = projectTransactionScriptScene(recording, 3)

    expect(beforeSave.items[0]).toMatchObject({ shape: 'square', color: 'teal' })
    expect(completed.items.map((item) => item.id)).toEqual(['item-1', 'item-2', 'item-3'])
    expect(completed.items[0]).toMatchObject({ shape: 'star', color: 'amber' })
    expect(backToBeforeSave).toEqual(beforeSave)
  })

  it('preserves historical read results across later updates and replay', async () => {
    const facts: TransactionScriptFact[] = []
    const graph = createTransactionScriptGraph((fact) => facts.push(fact))
    const initialSnapshot = captureTransactionScriptSnapshot(graph)

    await transactionScriptActions.readItem('item-1').execute(graph)
    const readEvents = adaptTransactionScriptFacts(facts, {
      actionId: 'action-0',
      firstSequence: 0,
      startTime: 0,
    })
    const readTimeline = createTimeline(readEvents)
    facts.length = 0

    await transactionScriptActions.updateItem('item-1', 'circle', 'emerald').execute(graph)
    const updateEvents = adaptTransactionScriptFacts(facts, {
      actionId: 'action-1',
      firstSequence: readEvents.length,
      startTime: readTimeline.end + 500,
    })
    const recording = {
      initialSnapshot,
      timeline: createTimeline([...readEvents, ...updateEvents]),
      actionCount: 2,
    }

    const atRead = projectTransactionScriptScene(recording, 4)
    const atUpdate = projectTransactionScriptScene(recording, 9)
    const replayedRead = projectTransactionScriptScene(recording, 4)

    expect(atRead.lastResult).toEqual({
      status: 'found',
      item: { id: 'item-1', shape: 'square', color: 'teal' },
    })
    expect(atUpdate.lastResult).toBeNull()
    expect(atUpdate.items[0]).toMatchObject({ shape: 'circle', color: 'emerald' })
    expect(replayedRead).toEqual(atRead)
  })

  it('clones item payloads when recording events', async () => {
    const facts: TransactionScriptFact[] = [{
      kind: 'ItemSaved',
      item: { id: 'item-1', shape: 'square', color: 'teal' },
    }]

    const events = adaptTransactionScriptFacts(facts, {
      actionId: 'action-0',
      firstSequence: 0,
      startTime: 0,
    })

    const eventPayload = events[0]?.payload
    const originalFact = facts[0]
    expect(eventPayload).not.toBe(originalFact)
    expect(eventPayload).toEqual(originalFact)
    if (eventPayload?.kind !== 'ItemSaved' || originalFact?.kind !== 'ItemSaved') {
      throw new Error('Expected an ItemSaved event')
    }
    expect(eventPayload.item).not.toBe(originalFact.item)
  })
})
