import { ColorHasChanged } from '../../domain/event-bus/ColorHasChanged.ts'
import { EventBus } from '../../domain/event-bus/EventBus.ts'
import { EventBusClient } from '../../domain/event-bus/EventBusClient.ts'
import { ShapeHasChanged } from '../../domain/event-bus/ShapeHasChanged.ts'
import type { EventBusFactObserver } from '../../domain/event-bus/types.ts'
import { WhenColorHasChangedDoSomething } from '../../domain/event-bus/WhenColorHasChangedDoSomething.ts'
import { WhenShapeHasChangedDoSomething } from '../../domain/event-bus/WhenShapeHasChangedDoSomething.ts'
import { WhenShapeHasChangedDoSomethingElse } from '../../domain/event-bus/WhenShapeHasChangedDoSomethingElse.ts'
import type { PatternAction } from '../types.ts'
import {
  eventBusComponentIds,
  type EventBusGraph,
  type EventBusSnapshot,
} from './types.ts'

export function createEventBusGraph(observe: EventBusFactObserver): EventBusGraph {
  const bus = new EventBus(observe)
  const shapeSubscriber = new WhenShapeHasChangedDoSomething()
  const secondShapeSubscriber = new WhenShapeHasChangedDoSomethingElse()
  const colorSubscriber = new WhenColorHasChangedDoSomething()
  bus.register(shapeSubscriber)
  bus.register(secondShapeSubscriber)
  bus.register(colorSubscriber)
  const client = new EventBusClient(bus, observe)

  return {
    client,
    bus,
    shapeSubscriber,
    secondShapeSubscriber,
    colorSubscriber,
    components: [
      { id: eventBusComponentIds.client, type: 'EventBusClient' },
      { id: eventBusComponentIds.bus, type: 'EventBus' },
      { id: eventBusComponentIds.shapeSubscriber, type: 'WhenShapeHasChangedDoSomething' },
      { id: eventBusComponentIds.secondShapeSubscriber, type: 'WhenShapeHasChangedDoSomethingElse' },
      { id: eventBusComponentIds.colorSubscriber, type: 'WhenColorHasChangedDoSomething' },
    ],
    edges: [
      {
        id: 'event-bus-client-to-bus',
        source: eventBusComponentIds.client,
        target: eventBusComponentIds.bus,
      },
      {
        id: 'event-bus-to-shape-subscriber',
        source: eventBusComponentIds.bus,
        target: eventBusComponentIds.shapeSubscriber,
      },
      {
        id: 'event-bus-to-second-shape-subscriber',
        source: eventBusComponentIds.bus,
        target: eventBusComponentIds.secondShapeSubscriber,
      },
      {
        id: 'event-bus-to-color-subscriber',
        source: eventBusComponentIds.bus,
        target: eventBusComponentIds.colorSubscriber,
      },
    ],
  }
}

export const eventBusActions = {
  shapeHasChanged: {
    execute: (graph: EventBusGraph) =>
      graph.client.publish(new ShapeHasChanged('item-1', 'circle')),
  } satisfies PatternAction<EventBusGraph>,
  colorHasChanged: {
    execute: (graph: EventBusGraph) =>
      graph.client.publish(new ColorHasChanged('item-1', 'teal')),
  } satisfies PatternAction<EventBusGraph>,
}

export function captureEventBusSnapshot(): EventBusSnapshot {
  return { completedSubscriberIds: [] }
}
