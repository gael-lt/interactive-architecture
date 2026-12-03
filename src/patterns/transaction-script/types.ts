import type {
	Database,
	ItemEntity,
} from "../../domain/transaction-script/Database.ts";
import type { ReadItemClient } from "../../domain/transaction-script/ReadItemClient.ts";
import type { ReadItemController } from "../../domain/transaction-script/ReadItemController.ts";
import type { TransactionScriptFact } from "../../domain/transaction-script/types.ts";
import type { UpdateItemClient } from "../../domain/transaction-script/UpdateItemClient.ts";
import type { UpdateItemController } from "../../domain/transaction-script/UpdateItemController.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const transactionScriptComponentIds = {
	updateClient: "update-item-client",
	readClient: "read-item-client",
	updateController: "update-item-controller",
	readController: "read-item-controller",
	database: "transaction-database",
} as const;

export type TransactionScriptEvent = SemanticEvent<
	TransactionScriptFact["kind"],
	TransactionScriptFact
>;

export type TransactionScriptResult =
	| { readonly status: "found"; readonly item: ItemEntity }
	| { readonly status: "not-found" };

export interface TransactionScriptSnapshot {
	readonly items: readonly ItemEntity[];
	readonly lastResult: TransactionScriptResult | null;
}

export type TransactionScriptSceneState =
	PatternSceneState<TransactionScriptEvent> & TransactionScriptSnapshot;

export interface TransactionScriptGraph extends PatternGraph {
	readonly updateClient: UpdateItemClient;
	readonly readClient: ReadItemClient;
	readonly updateController: UpdateItemController;
	readonly readController: ReadItemController;
	readonly database: Database;
}
