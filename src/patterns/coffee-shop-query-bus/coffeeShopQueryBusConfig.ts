import { findRecentLogs } from "../bus-middleware/recentLogs.ts";
import { coffeeShopBusMiddlewareConfig } from "../coffee-shop-bus-middleware/coffeeShopBusMiddlewareConfig.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import { QueryBusNode } from "../query-bus/QueryBusNode.tsx";
import { QueryHandlerNode } from "../query-bus/QueryHandlerNode.tsx";
import { coffeeShopQueryBusIntro } from "./CoffeeShopQueryBusIntro.tsx";
import { coffeeShopQueryBusDefinition } from "./index.ts";
import { getQueryBusCoffeeShopExplanation } from "./queryBusExplanations.ts";

export const coffeeShopQueryBusConfig: typeof coffeeShopBusMiddlewareConfig = {
	...coffeeShopBusMiddlewareConfig,
	definition: coffeeShopQueryBusDefinition,
	nodeTypes: {
		...coffeeShopBusMiddlewareConfig.nodeTypes,
		QueryBus: QueryBusNode,
		QueryHandler: QueryHandlerNode,
	},
	intro: coffeeShopQueryBusIntro,
	getExplanation: getQueryBusCoffeeShopExplanation,
	getNodeData(componentId, context) {
		if (componentId === coffeeShopComponentIds.queryLoggingMiddleware) {
			return { logs: findRecentLogs(context.sceneState.history, componentId) };
		}
		return coffeeShopBusMiddlewareConfig.getNodeData(componentId, context);
	},
};
