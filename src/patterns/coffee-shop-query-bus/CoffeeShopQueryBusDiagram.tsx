import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopQueryBusConfig } from "./coffeeShopQueryBusConfig.ts";

export function CoffeeShopQueryBusDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopQueryBusConfig} />;
}
