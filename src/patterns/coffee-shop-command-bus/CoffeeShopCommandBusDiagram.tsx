import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopRepositoryConfig } from "../coffee-shop-repository/coffeeShopRepositoryConfig.ts";
import { CommandBusNode } from "../command-bus/CommandBusNode.tsx";
import { CommandHandlerNode } from "../command-bus/CommandHandlerNode.tsx";
import { coffeeShopCommandBusIntro } from "./CoffeeShopCommandBusIntro.tsx";
import { getCommandBusCoffeeShopExplanation } from "./commandBusExplanations.ts";
import { coffeeShopCommandBusDefinition } from "./index.ts";

const config: typeof coffeeShopRepositoryConfig = {
	...coffeeShopRepositoryConfig,
	definition: coffeeShopCommandBusDefinition,
	nodeTypes: {
		...coffeeShopRepositoryConfig.nodeTypes,
		CommandBus: CommandBusNode,
		CommandHandler: CommandHandlerNode,
	},
	intro: coffeeShopCommandBusIntro,
	getExplanation: getCommandBusCoffeeShopExplanation,
};

export function CoffeeShopCommandBusDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
