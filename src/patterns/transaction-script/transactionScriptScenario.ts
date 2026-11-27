import type { Color } from '../../domain/shared/Color.ts'
import type { ItemId } from '../../domain/shared/ItemId.ts'
import type { Shape } from '../../domain/shared/Shape.ts'
import { Database, type ItemEntity } from '../../domain/transaction-script/Database.ts'
import { ReadItemController } from '../../domain/transaction-script/ReadItemController.ts'
import { TransactionScriptClient } from '../../domain/transaction-script/TransactionScriptClient.ts'
import type { TransactionScriptFactObserver } from '../../domain/transaction-script/types.ts'
import { UpdateItemController } from '../../domain/transaction-script/UpdateItemController.ts'
import type { PatternAction } from '../types.ts'
import {
  transactionScriptComponentIds,
  type TransactionScriptGraph,
  type TransactionScriptSnapshot,
} from './types.ts'

export const transactionScriptSeedItems: readonly ItemEntity[] = [
  { id: 'item-1', shape: 'square', color: 'teal' },
  { id: 'item-2', shape: 'triangle', color: 'indigo' },
  { id: 'item-3', shape: 'circle', color: 'rose' },
]

export function createTransactionScriptGraph(
  observe: TransactionScriptFactObserver,
): TransactionScriptGraph {
  const database = new Database(transactionScriptSeedItems, observe)
  const updateController = new UpdateItemController(database, observe)
  const readController = new ReadItemController(database, observe)
  const client = new TransactionScriptClient(updateController, readController, observe)

  return {
    client,
    updateController,
    readController,
    database,
    components: [
      { id: transactionScriptComponentIds.client, type: 'TransactionScriptClient' },
      { id: transactionScriptComponentIds.updateController, type: 'UpdateItemController' },
      { id: transactionScriptComponentIds.readController, type: 'ReadItemController' },
      { id: transactionScriptComponentIds.database, type: 'Database' },
    ],
    edges: [
      {
        id: 'transaction-client-to-update',
        source: transactionScriptComponentIds.client,
        target: transactionScriptComponentIds.updateController,
      },
      {
        id: 'transaction-client-to-read',
        source: transactionScriptComponentIds.client,
        target: transactionScriptComponentIds.readController,
      },
      {
        id: 'transaction-update-to-database',
        source: transactionScriptComponentIds.updateController,
        target: transactionScriptComponentIds.database,
      },
      {
        id: 'transaction-read-to-database',
        source: transactionScriptComponentIds.readController,
        target: transactionScriptComponentIds.database,
      },
    ],
  }
}

export const transactionScriptActions = {
  updateItem(
    id: ItemId,
    shape: Shape,
    color: Color,
  ): PatternAction<TransactionScriptGraph> {
    return { execute: (graph) => graph.client.updateItem(id, shape, color) }
  },
  readItem(id: ItemId): PatternAction<TransactionScriptGraph> {
    return {
      execute: async (graph) => {
        await graph.client.getItem(id)
      },
    }
  },
}

export function captureTransactionScriptSnapshot(
  graph: TransactionScriptGraph,
): TransactionScriptSnapshot {
  return {
    items: graph.database.getAllItems().map((item) => ({ ...item })),
    lastResult: null,
  }
}
