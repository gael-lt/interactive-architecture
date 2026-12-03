import { MiddlewareNode } from "../bus-middleware/MiddlewareNode.tsx";
import { findRecentLogs } from "../bus-middleware/recentLogs.ts";
import { coffeeShopCommandBusConfig } from "../coffee-shop-command-bus/coffeeShopCommandBusConfig.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import { getBusMiddlewareCoffeeShopExplanation } from "./busMiddlewareExplanations.ts";
import { coffeeShopBusMiddlewareIntro } from "./CoffeeShopBusMiddlewareIntro.tsx";
import { coffeeShopBusMiddlewareDefinition } from "./index.ts";

export const coffeeShopBusMiddlewareConfig: typeof coffeeShopCommandBusConfig =
	{
		...coffeeShopCommandBusConfig,
		definition: coffeeShopBusMiddlewareDefinition,
		nodeTypes: {
			...coffeeShopCommandBusConfig.nodeTypes,
			Middleware: MiddlewareNode,
		},
		intro: coffeeShopBusMiddlewareIntro,
		getExplanation: getBusMiddlewareCoffeeShopExplanation,
		getNodeData(componentId, context) {
			if (componentId === coffeeShopComponentIds.loggingMiddleware) {
				return {
					logs: findRecentLogs(context.sceneState.history, componentId),
				};
			}
			return coffeeShopCommandBusConfig.getNodeData(componentId, context);
		},
	};
