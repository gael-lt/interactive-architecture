import type { TransactionScriptFact } from '../../domain/transaction-script/types.ts'
import type { PatternDefinition } from '../types.ts'
import { adaptTransactionScriptFacts } from './transactionScriptAdapter.ts'
import {
  captureTransactionScriptSnapshot,
  createTransactionScriptGraph,
} from './transactionScriptScenario.ts'
import { projectTransactionScriptScene } from './transactionScriptSceneState.ts'
import type {
  TransactionScriptEvent,
  TransactionScriptGraph,
  TransactionScriptSceneState,
  TransactionScriptSnapshot,
} from './types.ts'

export const transactionScriptDefinition: PatternDefinition<
  TransactionScriptGraph,
  TransactionScriptFact,
  TransactionScriptEvent,
  TransactionScriptSnapshot,
  TransactionScriptSceneState
> = {
  createGraph: createTransactionScriptGraph,
  captureInitialSnapshot: captureTransactionScriptSnapshot,
  adapt: adaptTransactionScriptFacts,
  project: projectTransactionScriptScene,
}

export { transactionScriptActions } from './transactionScriptScenario.ts'
export { getTransactionScriptExplanation } from './transactionScriptExplanations.tsx'
export type { TransactionScriptEvent, TransactionScriptSceneState } from './types.ts'
