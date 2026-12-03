import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createBusMiddlewareCoffeeShopGraph } from "./busMiddlewareScenario.ts";

export const coffeeShopBusMiddlewareDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createBusMiddlewareCoffeeShopGraph,
};
