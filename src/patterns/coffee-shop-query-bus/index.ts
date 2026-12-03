import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createQueryBusCoffeeShopGraph } from "./queryBusScenario.ts";

export const coffeeShopQueryBusDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createQueryBusCoffeeShopGraph,
};
