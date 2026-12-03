import { ItemDatabase } from "../../domain/repository/ItemDatabase.ts";
import { ItemRepository } from "../../domain/repository/ItemRepository.ts";
import { ReadItemClient } from "../../domain/repository/ReadItemClient.ts";
import type {
	Item,
	ItemRow,
	RepositoryFactObserver,
} from "../../domain/repository/types.ts";
import { UpdateItemClient } from "../../domain/repository/UpdateItemClient.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { PatternAction } from "../types.ts";
import {
	type RepositoryGraph,
	type RepositorySnapshot,
	repositoryComponentIds,
} from "./types.ts";

const seedRows: readonly ItemRow[] = [
	{ id: "item-1", look: "teal square" },
	{ id: "item-2", look: "indigo triangle" },
	{ id: "item-3", look: "rose circle" },
];

export function createRepositoryGraph(
	observe: RepositoryFactObserver,
): RepositoryGraph {
	const database = new ItemDatabase(seedRows, observe);
	const items = new ItemRepository(database, observe);

	return {
		updateClient: new UpdateItemClient(items, observe),
		readClient: new ReadItemClient(items, observe),
		database,
		components: [
			{
				id: repositoryComponentIds.updateClient,
				type: "UpdateItemClient",
				size: { width: 180, height: 168 },
			},
			{
				id: repositoryComponentIds.readClient,
				type: "ReadItemClient",
				size: { width: 180, height: 154 },
			},
			{
				id: repositoryComponentIds.repository,
				type: "Repository",
				size: { width: 160, height: 43 },
			},
			{
				id: repositoryComponentIds.database,
				type: "ItemDatabase",
				size: { width: 272, height: 140 },
			},
		],
		edges: [
			{
				id: "update-client-to-repository",
				source: repositoryComponentIds.updateClient,
				target: repositoryComponentIds.repository,
			},
			{
				id: "read-client-to-repository",
				source: repositoryComponentIds.readClient,
				target: repositoryComponentIds.repository,
			},
			{
				id: "repository-to-database",
				source: repositoryComponentIds.repository,
				target: repositoryComponentIds.database,
			},
		],
	};
}

export const repositoryActions = {
	updateItem: (item: Item): PatternAction<RepositoryGraph> => ({
		execute: ({ updateClient }) => updateClient.updateItem(item),
	}),
	readItem: (id: ItemId): PatternAction<RepositoryGraph> => ({
		execute: async ({ readClient }) => {
			await readClient.readItem(id);
		},
	}),
};

export function captureRepositorySnapshot(
	graph: RepositoryGraph,
): RepositorySnapshot {
	return { rows: graph.database.captureRows(), lastResult: null };
}
