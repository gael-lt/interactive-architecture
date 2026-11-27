import type { EventBusFact } from '../../domain/event-bus/types.ts'
import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../../visualization/ArchitecturePatternDiagram.tsx'
import { EventBusClientNode } from './EventBusClientNode.tsx'
import { EventBusNode } from './EventBusNode.tsx'
import { eventPatternIntro } from './EventBusPatternIntro.tsx'
import {
  eventBusActions,
  eventBusDefinition,
  getEventBusExplanation,
} from './index.ts'
import {
  eventBusComponentIds,
  type EventBusEvent,
  type EventBusGraph,
  type EventBusSceneState,
  type EventBusSnapshot,
} from './types.ts'
import { WhenColorHasChangedDoSomethingNode } from './WhenColorHasChangedDoSomethingNode.tsx'
import { WhenShapeHasChangedDoSomethingElseNode } from './WhenShapeHasChangedDoSomethingElseNode.tsx'
import { WhenShapeHasChangedDoSomethingNode } from './WhenShapeHasChangedDoSomethingNode.tsx'

const nodeTypes = {
  EventBusClient: EventBusClientNode,
  EventBus: EventBusNode,
  WhenColorHasChangedDoSomething: WhenColorHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomething: WhenShapeHasChangedDoSomethingNode,
  WhenShapeHasChangedDoSomethingElse: WhenShapeHasChangedDoSomethingElseNode,
}

const config: PatternConfig<
  EventBusGraph,
  EventBusFact,
  EventBusEvent,
  EventBusSnapshot,
  EventBusSceneState
> = {
  definition: eventBusDefinition,
  nodeTypes,
  intro: eventPatternIntro,
  getExplanation: getEventBusExplanation,
  getNodeData(componentId, { canStartAction, startAction }) {
    if (componentId !== eventBusComponentIds.client) {
      return {}
    }

    return {
      disabled: !canStartAction,
      onShapeHasChanged: () => startAction(eventBusActions.shapeHasChanged),
      onColorHasChanged: () => startAction(eventBusActions.colorHasChanged),
    }
  },
}

export function EventBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />
}
