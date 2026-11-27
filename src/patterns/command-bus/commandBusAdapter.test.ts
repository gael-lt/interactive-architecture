import { describe, expect, it } from 'vitest'
import type { CommandBusFact } from '../../domain/command-bus/types.ts'
import { createTimeline } from '../../simulation/Timeline.ts'
import { adaptCommandBusFacts } from './commandBusAdapter.ts'
import { commandBusActions, createCommandBusGraph } from './commandBusScenario.ts'
import { projectCommandBusScene } from './commandBusSceneState.ts'
import { commandBusComponentIds } from './types.ts'

async function recordShapeAction() {
  const facts: CommandBusFact[] = []
  const graph = createCommandBusGraph((fact) => facts.push(fact))
  await commandBusActions.changeShape.execute(graph)
  const events = adaptCommandBusFacts(facts, {
    actionId: 'action-0',
    firstSequence: 0,
    startTime: 0,
  })
  return { events, timeline: createTimeline(events) }
}

describe('commandBusAdapter', () => {
  it('records the real dispatch as stable semantic events', async () => {
    const { events, timeline } = await recordShapeAction()

    expect(events.map((event) => event.kind)).toEqual([
      'CommandDispatched',
      'CommandRouted',
      'CommandHandled',
    ])
    expect(events.map((event) => event.id)).toEqual([
      'action-0.0.CommandDispatched',
      'action-0.1.CommandRouted',
      'action-0.2.CommandHandled',
    ])
    expect(events.map((event) => event.time)).toEqual([0, 500, 1000])
    expect(events[1]?.causedBy).toBe(events[0]?.id)
    expect(events[2]?.subjectIds).toEqual([commandBusComponentIds.changeShapeHandler])
    expect(timeline.end).toBe(1500)
  })

  it('projects identical state when moving forward and backward', async () => {
    const { timeline } = await recordShapeAction()
    const recording = {
      initialSnapshot: { completedHandlerIds: [] },
      timeline,
      actionCount: 1,
    }

    const initial = projectCommandBusScene(recording, 0)
    const routed = projectCommandBusScene(recording, 2)
    const completed = projectCommandBusScene(recording, 3)
    const backToRouted = projectCommandBusScene(recording, 2)

    expect(initial.history).toEqual([])
    expect(routed.currentEvent?.kind).toBe('CommandRouted')
    expect(completed.completedHandlerIds).toEqual([
      commandBusComponentIds.changeShapeHandler,
    ])
    expect(backToRouted).toEqual(routed)
  })
})
