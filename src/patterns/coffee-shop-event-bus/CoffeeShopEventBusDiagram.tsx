import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopEventBusConfig } from "./coffeeShopEventBusConfig.ts";

export function CoffeeShopEventBusDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopEventBusConfig} />;
}
