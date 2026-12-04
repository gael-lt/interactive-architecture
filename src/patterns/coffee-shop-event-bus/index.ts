import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createEventBusCoffeeShopGraph } from "./eventBusScenario.ts";

export const coffeeShopEventBusDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createEventBusCoffeeShopGraph,
};
