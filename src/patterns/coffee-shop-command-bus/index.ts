import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createCommandBusCoffeeShopGraph } from "./commandBusScenario.ts";

export const coffeeShopCommandBusDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createCommandBusCoffeeShopGraph,
};
