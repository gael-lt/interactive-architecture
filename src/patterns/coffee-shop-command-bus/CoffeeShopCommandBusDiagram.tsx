import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopCommandBusConfig } from "./coffeeShopCommandBusConfig.ts";

export function CoffeeShopCommandBusDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopCommandBusConfig} />;
}
