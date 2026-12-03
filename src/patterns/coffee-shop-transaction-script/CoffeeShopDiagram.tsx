import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopConfig } from "./coffeeShopConfig.ts";

export function CoffeeShopDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopConfig} />;
}
