import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptCoffeeShopFacts } from "./coffeeShopAdapter.ts";
import {
	captureCoffeeShopSnapshot,
	createCoffeeShopGraph,
} from "./coffeeShopScenario.ts";
import { projectCoffeeShopScene } from "./coffeeShopSceneState.ts";
import type {
	CoffeeShopEvent,
	CoffeeShopGraph,
	CoffeeShopSceneState,
	CoffeeShopSnapshot,
} from "./types.ts";

export const coffeeShopDefinition: PatternDefinition<
	CoffeeShopGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	CoffeeShopSnapshot,
	CoffeeShopSceneState
> = {
	createGraph: createCoffeeShopGraph,
	captureInitialSnapshot: captureCoffeeShopSnapshot,
	adapt: adaptCoffeeShopFacts,
	project: projectCoffeeShopScene,
};

export { getCoffeeShopExplanation } from "./coffeeShopExplanations.tsx";
export { coffeeShopActions } from "./coffeeShopScenario.ts";
