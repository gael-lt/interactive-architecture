import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { adaptCoffeeShopFacts } from "../coffee-shop-transaction-script/coffeeShopAdapter.ts";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type { PatternDefinition } from "../types.ts";
import {
	captureProjectionSnapshot,
	createProjectionCoffeeShopGraph,
} from "./projectionScenario.ts";
import { projectProjectionScene } from "./projectionSceneState.ts";
import type {
	ProjectionGraph,
	ProjectionSceneState,
	ProjectionSnapshot,
} from "./types.ts";

export const coffeeShopProjectionDefinition: PatternDefinition<
	ProjectionGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	ProjectionSnapshot,
	ProjectionSceneState
> = {
	createGraph: createProjectionCoffeeShopGraph,
	captureInitialSnapshot: captureProjectionSnapshot,
	adapt: adaptCoffeeShopFacts,
	project: projectProjectionScene,
};
