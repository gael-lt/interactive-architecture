import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopDomainModelConfig } from "../coffee-shop-domain-model/coffeeShopDomainModelConfig.ts";
import { RepositoryNode } from "../repository/RepositoryNode.tsx";
import { coffeeShopRepositoryIntro } from "./CoffeeShopRepositoryIntro.tsx";
import { coffeeShopRepositoryDefinition } from "./index.ts";
import { getRepositoryCoffeeShopExplanation } from "./repositoryExplanations.ts";

const config: typeof coffeeShopDomainModelConfig = {
	...coffeeShopDomainModelConfig,
	definition: coffeeShopRepositoryDefinition,
	nodeTypes: {
		...coffeeShopDomainModelConfig.nodeTypes,
		Repository: RepositoryNode,
	},
	intro: coffeeShopRepositoryIntro,
	getExplanation: getRepositoryCoffeeShopExplanation,
};

export function CoffeeShopRepositoryDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
