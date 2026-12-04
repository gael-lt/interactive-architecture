import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import type { PatternConfig } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopProjectionConfig } from "../coffee-shop-projection/coffeeShopProjectionConfig.ts";
import {
	type CoffeeShopEvent,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import { coffeeShopEventSourcingIntro } from "./CoffeeShopEventSourcingIntro.tsx";
import { getEventSourcingCoffeeShopExplanation } from "./eventSourcingExplanations.ts";
import { coffeeShopEventSourcingDefinition } from "./index.ts";
import type {
	EventSourcingGraph,
	EventSourcingSceneState,
	EventSourcingSnapshot,
} from "./types.ts";

export const coffeeShopEventSourcingConfig: PatternConfig<
	EventSourcingGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	EventSourcingSnapshot,
	EventSourcingSceneState
> = {
	definition: coffeeShopEventSourcingDefinition,
	nodeTypes: coffeeShopProjectionConfig.nodeTypes,
	intro: coffeeShopEventSourcingIntro,
	getExplanation: getEventSourcingCoffeeShopExplanation,
	getNodeData(componentId, context) {
		const data = coffeeShopProjectionConfig.getNodeData(componentId, context);
		return componentId === coffeeShopComponentIds.database
			? { ...data, events: context.sceneState.events }
			: data;
	},
};
