import { ArchitecturePatternDiagram } from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopBusMiddlewareConfig } from "./coffeeShopBusMiddlewareConfig.ts";

export function CoffeeShopBusMiddlewareDiagram() {
	return <ArchitecturePatternDiagram config={coffeeShopBusMiddlewareConfig} />;
}
