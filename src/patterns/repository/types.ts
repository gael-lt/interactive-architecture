import type { ItemDatabase } from "../../domain/repository/ItemDatabase.ts";
import type { ReadItemClient } from "../../domain/repository/ReadItemClient.ts";
import type {
	Item,
	ItemRow,
	RepositoryFact,
} from "../../domain/repository/types.ts";
import type { UpdateItemClient } from "../../domain/repository/UpdateItemClient.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const repositoryComponentIds = {
	updateClient: "UpdateItemClient",
	readClient: "ReadItemClient",
	repository: "ItemRepository",
	database: "ItemDatabase",
} as const;

export type RepositoryEvent = SemanticEvent<
	RepositoryFact["kind"],
	RepositoryFact
>;

export type ReadResult =
	| { readonly status: "found"; readonly item: Item }
	| { readonly status: "not-found" };

export interface RepositorySnapshot {
	readonly rows: readonly ItemRow[];
	readonly lastResult: ReadResult | null;
}

export type RepositorySceneState = PatternSceneState<RepositoryEvent> &
	RepositorySnapshot;

export interface RepositoryGraph extends PatternGraph {
	readonly updateClient: UpdateItemClient;
	readonly readClient: ReadItemClient;
	readonly database: ItemDatabase;
}
