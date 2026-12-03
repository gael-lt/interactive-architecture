import { coffeeShopDomainModelConfig } from "../coffee-shop-domain-model/coffeeShopDomainModelConfig.ts";
import { RepositoryNode } from "../repository/RepositoryNode.tsx";
import { coffeeShopRepositoryIntro } from "./CoffeeShopRepositoryIntro.tsx";
import { coffeeShopRepositoryDefinition } from "./index.ts";
import { getRepositoryCoffeeShopExplanation } from "./repositoryExplanations.ts";

export const coffeeShopRepositoryConfig: typeof coffeeShopDomainModelConfig = {
	...coffeeShopDomainModelConfig,
	definition: coffeeShopRepositoryDefinition,
	nodeTypes: {
		...coffeeShopDomainModelConfig.nodeTypes,
		Repository: RepositoryNode,
	},
	intro: coffeeShopRepositoryIntro,
	getExplanation: getRepositoryCoffeeShopExplanation,
};
