import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopDomainModelConfig } from "./coffeeShopDomainModelConfig.ts";

export function CoffeeShopDomainModelDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopDomainModelConfig} />;
}
