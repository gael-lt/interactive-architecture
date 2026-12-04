import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopEventSourcingConfig } from "./coffeeShopEventSourcingConfig.ts";

export function CoffeeShopEventSourcingDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopEventSourcingConfig} />;
}
