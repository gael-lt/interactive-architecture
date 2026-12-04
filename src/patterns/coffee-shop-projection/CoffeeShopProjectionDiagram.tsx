import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopProjectionConfig } from "./coffeeShopProjectionConfig.ts";

export function CoffeeShopProjectionDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopProjectionConfig} />;
}
