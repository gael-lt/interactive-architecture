import type { Color } from '../../domain/shared/Color.ts'
import type { Shape } from '../../domain/shared/Shape.ts'
import type { TransactionScriptFact } from '../../domain/transaction-script/types.ts'
import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../../visualization/ArchitecturePatternDiagram.tsx'
import { DatabaseNode } from './DatabaseNode.tsx'
import {
  getTransactionScriptExplanation,
  transactionScriptActions,
  transactionScriptDefinition,
} from './index.ts'
import { ReadItemControllerNode } from './ReadItemControllerNode.tsx'
import { TransactionScriptClientNode } from './TransactionScriptClientNode.tsx'
import { transactionScriptPatternIntro } from './TransactionScriptPatternIntro.tsx'
import {
  transactionScriptComponentIds,
  type TransactionScriptEvent,
  type TransactionScriptGraph,
  type TransactionScriptSceneState,
  type TransactionScriptSnapshot,
} from './types.ts'
import { UpdateItemControllerNode } from './UpdateItemControllerNode.tsx'

const nodeTypes = {
  TransactionScriptClient: TransactionScriptClientNode,
  UpdateItemController: UpdateItemControllerNode,
  ReadItemController: ReadItemControllerNode,
  Database: DatabaseNode,
}

const config: PatternConfig<
  TransactionScriptGraph,
  TransactionScriptFact,
  TransactionScriptEvent,
  TransactionScriptSnapshot,
  TransactionScriptSceneState
> = {
  definition: transactionScriptDefinition,
  nodeTypes,
  intro: transactionScriptPatternIntro,
  getExplanation: getTransactionScriptExplanation,
  getNodeData(componentId, { canStartAction, sceneState, startAction }) {
    if (componentId === transactionScriptComponentIds.database) {
      return { items: sceneState.items }
    }
    if (componentId !== transactionScriptComponentIds.client) {
      return {}
    }

    return {
      disabled: !canStartAction,
      lastResult: sceneState.lastResult,
      onUpdate: (id: string, shape: Shape, color: Color) =>
        startAction(transactionScriptActions.updateItem(id, shape, color)),
      onRead: (id: string) => startAction(transactionScriptActions.readItem(id)),
    }
  },
}

export function TransactionScriptPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />
}
