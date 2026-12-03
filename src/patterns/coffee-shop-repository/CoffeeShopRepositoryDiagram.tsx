import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopRepositoryConfig } from "./coffeeShopRepositoryConfig.ts";

export function CoffeeShopRepositoryDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopRepositoryConfig} />;
}
