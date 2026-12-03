import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createDomainModelCoffeeShopGraph } from "./domainModelScenario.ts";

export const coffeeShopDomainModelDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createDomainModelCoffeeShopGraph,
};
