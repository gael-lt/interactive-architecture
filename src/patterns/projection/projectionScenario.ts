import { FindItemsClient } from "../../domain/projection/FindItemsClient.ts";
import { ItemPublisher } from "../../domain/projection/ItemPublisher.ts";
import { ItemsByColorProjection } from "../../domain/projection/ItemsByColorProjection.ts";
import { ItemsByColorReadModel } from "../../domain/projection/ItemsByColorReadModel.ts";
import type {
	ColorGroup,
	ProjectionFactObserver,
} from "../../domain/projection/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { PatternAction } from "../types.ts";
import {
	type ProjectionGraph,
	type ProjectionSnapshot,
	projectionComponentIds,
} from "./types.ts";

const seedGroups: readonly ColorGroup[] = [
	{ color: "teal", itemIds: ["item-1", "item-2"] },
	{ color: "rose", itemIds: ["item-3"] },
];

export function createProjectionGraph(
	observe: ProjectionFactObserver,
): ProjectionGraph {
	const readModel = new ItemsByColorReadModel(seedGroups, observe);
	const projection = new ItemsByColorProjection(readModel, observe);

	return {
		publisher: new ItemPublisher(projection, observe),
		findClient: new FindItemsClient(readModel, observe),
		readModel,
		components: [
			{
				id: projectionComponentIds.publisher,
				type: "ItemPublisher",
				size: { width: 180, height: 130 },
			},
			{
				id: projectionComponentIds.findClient,
				type: "FindItemsClient",
				size: { width: 180, height: 140 },
			},
			{
				id: projectionComponentIds.projection,
				type: "Projection",
				size: { width: 180, height: 43 },
			},
			{
				id: projectionComponentIds.readModel,
				type: "ReadModel",
				size: { width: 272, height: 140 },
			},
		],
		edges: [
			{
				id: "publisher-to-projection",
				source: projectionComponentIds.publisher,
				target: projectionComponentIds.projection,
			},
			{
				id: "projection-to-read-model",
				source: projectionComponentIds.projection,
				target: projectionComponentIds.readModel,
			},
			{
				id: "find-client-to-read-model",
				source: projectionComponentIds.findClient,
				target: projectionComponentIds.readModel,
			},
		],
	};
}

export const projectionActions = {
	changeColor: (id: ItemId, color: Color): PatternAction<ProjectionGraph> => ({
		execute: ({ publisher }) => publisher.changeColor(id, color),
	}),
	findItems: (color: Color): PatternAction<ProjectionGraph> => ({
		execute: async ({ findClient }) => {
			await findClient.findItems(color);
		},
	}),
};

export function captureProjectionSnapshot({
	readModel,
}: ProjectionGraph): ProjectionSnapshot {
	return { groups: readModel.captureGroups(), foundItemIds: null };
}
