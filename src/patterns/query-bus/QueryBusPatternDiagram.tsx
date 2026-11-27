import type { QueryBusFact } from '../../domain/query-bus/types.ts'
import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../../visualization/ArchitecturePatternDiagram.tsx'
import { GetItemColorHandlerNode } from './GetItemColorHandlerNode.tsx'
import { GetItemShapeHandlerNode } from './GetItemShapeHandlerNode.tsx'
import { QueryBusClientNode } from './QueryBusClientNode.tsx'
import { QueryBusNode } from './QueryBusNode.tsx'
import { queryBusPatternIntro } from './QueryBusPatternIntro.tsx'
import {
  getQueryBusExplanation,
  queryBusActions,
  queryBusDefinition,
} from './index.ts'
import {
  queryBusComponentIds,
  type QueryBusEvent,
  type QueryBusGraph,
  type QueryBusSceneState,
  type QueryBusSnapshot,
} from './types.ts'

const nodeTypes = {
  QueryBusClient: QueryBusClientNode,
  QueryBus: QueryBusNode,
  GetItemColorHandler: GetItemColorHandlerNode,
  GetItemShapeHandler: GetItemShapeHandlerNode,
}

const config: PatternConfig<
  QueryBusGraph,
  QueryBusFact,
  QueryBusEvent,
  QueryBusSnapshot,
  QueryBusSceneState
> = {
  definition: queryBusDefinition,
  nodeTypes,
  intro: queryBusPatternIntro,
  getExplanation: getQueryBusExplanation,
  getNodeData(componentId, { canStartAction, sceneState, startAction }) {
    if (componentId !== queryBusComponentIds.client) {
      return {}
    }

    return {
      disabled: !canStartAction,
      lastResult: sceneState.lastResult,
      onGetColor: () => startAction(queryBusActions.getColor),
      onGetShape: () => startAction(queryBusActions.getShape),
    }
  },
}

export function QueryBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />
}
