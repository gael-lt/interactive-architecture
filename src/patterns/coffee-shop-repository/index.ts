import { coffeeShopDefinition } from "../coffee-shop-transaction-script/index.ts";
import { createRepositoryCoffeeShopGraph } from "./repositoryScenario.ts";

export const coffeeShopRepositoryDefinition: typeof coffeeShopDefinition = {
	...coffeeShopDefinition,
	createGraph: createRepositoryCoffeeShopGraph,
};
