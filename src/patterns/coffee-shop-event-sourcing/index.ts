import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { adaptCoffeeShopFacts } from "../coffee-shop-transaction-script/coffeeShopAdapter.ts";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type { PatternDefinition } from "../types.ts";
import {
	captureEventSourcingSnapshot,
	createEventSourcingCoffeeShopGraph,
} from "./eventSourcingScenario.ts";
import { projectEventSourcingScene } from "./eventSourcingSceneState.ts";
import type {
	EventSourcingGraph,
	EventSourcingSceneState,
	EventSourcingSnapshot,
} from "./types.ts";

export const coffeeShopEventSourcingDefinition: PatternDefinition<
	EventSourcingGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	EventSourcingSnapshot,
	EventSourcingSceneState
> = {
	createGraph: createEventSourcingCoffeeShopGraph,
	captureInitialSnapshot: captureEventSourcingSnapshot,
	adapt: adaptCoffeeShopFacts,
	project: projectEventSourcingScene,
};
