import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import type { PatternConfig } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopEventBusConfig } from "../coffee-shop-event-bus/coffeeShopEventBusConfig.ts";
import {
	type CoffeeShopEvent,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import { ProjectionNode } from "../projection/ProjectionNode.tsx";
import { coffeeShopProjectionIntro } from "./CoffeeShopProjectionIntro.tsx";
import { coffeeShopProjectionDefinition } from "./index.ts";
import { getProjectionCoffeeShopExplanation } from "./projectionExplanations.ts";
import {
	type ProjectionGraph,
	type ProjectionSceneState,
	type ProjectionSnapshot,
	readModelNames,
} from "./types.ts";

const readModelTables = [
	{ name: readModelNames.orderStatus, valueLabel: "Status" },
	{ name: readModelNames.pickupScreen, valueLabel: "Customer" },
];

export const coffeeShopProjectionConfig: PatternConfig<
	ProjectionGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	ProjectionSnapshot,
	ProjectionSceneState
> = {
	definition: coffeeShopProjectionDefinition,
	nodeTypes: {
		...coffeeShopEventBusConfig.nodeTypes,
		Projection: ProjectionNode,
	},
	intro: coffeeShopProjectionIntro,
	getExplanation: getProjectionCoffeeShopExplanation,
	getNodeData(componentId, context) {
		if (componentId !== coffeeShopComponentIds.database) {
			return coffeeShopEventBusConfig.getNodeData(componentId, context);
		}
		const { orders, readModelRows } = context.sceneState;
		return {
			orders,
			readModels: readModelTables.map((table) => ({
				...table,
				rows: readModelRows[table.name] ?? [],
			})),
		};
	},
};
