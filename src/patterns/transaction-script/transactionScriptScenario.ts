import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import {
	Database,
	type ItemEntity,
} from "../../domain/transaction-script/Database.ts";
import { ReadItemClient } from "../../domain/transaction-script/ReadItemClient.ts";
import { ReadItemController } from "../../domain/transaction-script/ReadItemController.ts";
import type { TransactionScriptFactObserver } from "../../domain/transaction-script/types.ts";
import { UpdateItemClient } from "../../domain/transaction-script/UpdateItemClient.ts";
import { UpdateItemController } from "../../domain/transaction-script/UpdateItemController.ts";
import type { PatternAction } from "../types.ts";
import {
	type TransactionScriptGraph,
	type TransactionScriptSnapshot,
	transactionScriptComponentIds,
} from "./types.ts";

export const transactionScriptSeedItems: readonly ItemEntity[] = [
	{ id: "item-1", shape: "square", color: "teal" },
	{ id: "item-2", shape: "triangle", color: "indigo" },
	{ id: "item-3", shape: "circle", color: "rose" },
];

export function createTransactionScriptGraph(
	observe: TransactionScriptFactObserver,
): TransactionScriptGraph {
	const database = new Database(transactionScriptSeedItems, observe);
	const updateController = new UpdateItemController(database, observe);
	const readController = new ReadItemController(database, observe);
	const updateClient = new UpdateItemClient(updateController, observe);
	const readClient = new ReadItemClient(readController, observe);

	return {
		updateClient,
		readClient,
		updateController,
		readController,
		database,
		components: [
			{
				id: transactionScriptComponentIds.updateClient,
				type: "UpdateItemClient",
				size: { width: 180, height: 168 },
			},
			{
				id: transactionScriptComponentIds.readClient,
				type: "ReadItemClient",
				size: { width: 180, height: 154 },
			},
			{
				id: transactionScriptComponentIds.updateController,
				type: "UpdateItemController",
				size: { width: 166, height: 43 },
			},
			{
				id: transactionScriptComponentIds.readController,
				type: "ReadItemController",
				size: { width: 160, height: 43 },
			},
			{
				id: transactionScriptComponentIds.database,
				type: "Database",
				size: { width: 272, height: 140 },
			},
		],
		edges: [
			{
				id: "transaction-client-to-update",
				source: transactionScriptComponentIds.updateClient,
				target: transactionScriptComponentIds.updateController,
			},
			{
				id: "transaction-client-to-read",
				source: transactionScriptComponentIds.readClient,
				target: transactionScriptComponentIds.readController,
			},
			{
				id: "transaction-update-to-database",
				source: transactionScriptComponentIds.updateController,
				target: transactionScriptComponentIds.database,
			},
			{
				id: "transaction-read-to-database",
				source: transactionScriptComponentIds.readController,
				target: transactionScriptComponentIds.database,
			},
		],
	};
}

export const transactionScriptActions = {
	updateItem(
		id: ItemId,
		shape: Shape,
		color: Color,
	): PatternAction<TransactionScriptGraph> {
		return {
			execute: (graph) => graph.updateClient.updateItem(id, shape, color),
		};
	},
	readItem(id: ItemId): PatternAction<TransactionScriptGraph> {
		return {
			execute: async (graph) => {
				await graph.readClient.getItem(id);
			},
		};
	},
};

export function captureTransactionScriptSnapshot(
	graph: TransactionScriptGraph,
): TransactionScriptSnapshot {
	return {
		items: graph.database.getAllItems().map((item) => ({ ...item })),
		lastResult: null,
	};
}
