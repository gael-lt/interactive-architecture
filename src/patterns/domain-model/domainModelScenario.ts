import { ChangeColorClient } from "../../domain/domain-model/ChangeColorClient.ts";
import { ChangeShapeClient } from "../../domain/domain-model/ChangeShapeClient.ts";
import { Item } from "../../domain/domain-model/Item.ts";
import type {
	DomainModelFactObserver,
	ItemState,
} from "../../domain/domain-model/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import type { PatternAction } from "../types.ts";
import {
	type DomainModelGraph,
	type DomainModelSnapshot,
	domainModelComponentIds,
} from "./types.ts";

const seedItem: ItemState = { shape: "square", color: "teal" };
const clientSize = { width: 180, height: 110 };

export function createDomainModelGraph(
	observe: DomainModelFactObserver,
): DomainModelGraph {
	const item = new Item(seedItem, observe);

	return {
		shapeClient: new ChangeShapeClient(item, observe),
		colorClient: new ChangeColorClient(item, observe),
		item,
		components: [
			{
				id: domainModelComponentIds.shapeClient,
				type: "ChangeShapeClient",
				size: clientSize,
			},
			{
				id: domainModelComponentIds.colorClient,
				type: "ChangeColorClient",
				size: clientSize,
			},
			{
				id: domainModelComponentIds.item,
				type: "Aggregate",
				size: { width: 340, height: 78 },
			},
		],
		edges: [
			{
				id: "shape-client-to-item",
				source: domainModelComponentIds.shapeClient,
				target: domainModelComponentIds.item,
			},
			{
				id: "color-client-to-item",
				source: domainModelComponentIds.colorClient,
				target: domainModelComponentIds.item,
			},
		],
	};
}

export const domainModelActions = {
	changeShape: (shape: Shape): PatternAction<DomainModelGraph> => ({
		execute: async ({ shapeClient }) => {
			await shapeClient.changeShape(shape);
		},
	}),
	changeColor: (color: Color): PatternAction<DomainModelGraph> => ({
		execute: async ({ colorClient }) => {
			await colorClient.changeColor(color);
		},
	}),
};

export function captureDomainModelSnapshot(
	graph: DomainModelGraph,
): DomainModelSnapshot {
	return { item: graph.item.captureState(), lastAnswer: null };
}
