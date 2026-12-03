import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopConfig } from "../coffee-shop-transaction-script/coffeeShopConfig.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import { AggregateNode } from "../domain-model/AggregateNode.tsx";
import { coffeeShopDomainModelIntro } from "./CoffeeShopDomainModelIntro.tsx";
import { getDomainModelCoffeeShopExplanation } from "./domainModelExplanations.ts";
import { coffeeShopDomainModelDefinition } from "./index.ts";
import { orderStatusCheck } from "./orderStatusCheck.ts";

const controllerIds: readonly string[] = [
	coffeeShopComponentIds.startPreparing,
	coffeeShopComponentIds.markReady,
	coffeeShopComponentIds.pickUp,
];

const config: typeof coffeeShopConfig = {
	definition: coffeeShopDomainModelDefinition,
	nodeTypes: { ...coffeeShopConfig.nodeTypes, Aggregate: AggregateNode },
	intro: coffeeShopDomainModelIntro,
	getExplanation: getDomainModelCoffeeShopExplanation,
	getNodeData(componentId, context) {
		if (componentId === coffeeShopComponentIds.order) {
			return { rule: orderStatusCheck };
		}
		if (controllerIds.includes(componentId)) {
			return {};
		}
		return coffeeShopConfig.getNodeData(componentId, context);
	},
};

export function CoffeeShopDomainModelDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
