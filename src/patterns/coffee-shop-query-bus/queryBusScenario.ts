import { PickUpController } from "../../domain/coffee-shop-command-bus/PickUpController.ts";
import { GetOrderController } from "../../domain/coffee-shop-query-bus/GetOrderController.ts";
import { GetOrderHandler } from "../../domain/coffee-shop-query-bus/GetOrderHandler.ts";
import { GetPickupScreenController } from "../../domain/coffee-shop-query-bus/GetPickupScreenController.ts";
import { GetPickupScreenHandler } from "../../domain/coffee-shop-query-bus/GetPickupScreenHandler.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import { PickupCounter } from "../../domain/coffee-shop-transaction-script/PickupCounter.ts";
import { PickupScreen } from "../../domain/coffee-shop-transaction-script/PickupScreen.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import type { CommandBus } from "../../domain/command-bus/CommandBus.ts";
import { MiddlewareQueryBus } from "../../domain/query-bus/MiddlewareQueryBus.ts";
import type { Query } from "../../domain/query-bus/Query.ts";
import type { QueryBus } from "../../domain/query-bus/QueryBus.ts";
import type { QueryHandler } from "../../domain/query-bus/QueryHandler.ts";
import { QueryLoggingMiddleware } from "../../domain/query-bus/QueryLoggingMiddleware.ts";
import {
	busMiddlewareDiagram,
	createMiddlewareCommandBus,
} from "../coffee-shop-bus-middleware/busMiddlewareScenario.ts";
import { connectToCommandBus } from "../coffee-shop-command-bus/commandBusScenario.ts";
import { routeThroughBus } from "../coffee-shop-command-bus/routeThroughBus.ts";
import {
	connect,
	seedOrders,
} from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import {
	type CoffeeShopGraph,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type { PatternGraph } from "../types.ts";

const handlerIdByControllerId: ReadonlyMap<string, string> = new Map([
	[coffeeShopComponentIds.getOrder, coffeeShopComponentIds.getOrderHandler],
	[
		coffeeShopComponentIds.getPickupScreen,
		coffeeShopComponentIds.getPickupScreenHandler,
	],
]);

export const queryControllerIds = [...handlerIdByControllerId.keys()];
export const queryHandlerIds = [...handlerIdByControllerId.values()];

export const queryBusDiagram: PatternGraph = {
	components: [
		...busMiddlewareDiagram.components,
		{
			id: coffeeShopComponentIds.queryBus,
			type: "QueryBus",
			size: { width: 200, height: 80 },
		},
		{
			id: coffeeShopComponentIds.queryLoggingMiddleware,
			type: "Middleware",
			size: { width: 200, height: 84 },
			below: coffeeShopComponentIds.queryBus,
		},
		...queryHandlerIds.map((id) => ({
			id,
			type: "QueryHandler",
			size: { width: 180, height: 43 },
		})),
	],
	edges: [
		...routeThroughBus(
			busMiddlewareDiagram.edges,
			coffeeShopComponentIds.queryBus,
			handlerIdByControllerId,
		),
		connect(
			coffeeShopComponentIds.queryBus,
			coffeeShopComponentIds.queryLoggingMiddleware,
		),
	],
};

export function createQueryBus(
	handlers: readonly QueryHandler<Query<ScriptResult>, ScriptResult>[],
	observe: CoffeeShopFactObserver,
): MiddlewareQueryBus<ScriptResult> {
	const queryBus = new MiddlewareQueryBus<ScriptResult>(
		[new QueryLoggingMiddleware(observe)],
		observe,
	);
	for (const handler of handlers) {
		queryBus.register(handler);
	}
	return queryBus;
}

export function createQueryBusCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	return connectToBothBuses(
		database,
		createMiddlewareCommandBus(database, observe),
		createDatabaseQueryBus(database, observe),
		queryBusDiagram,
		observe,
	);
}

export function createDatabaseQueryBus(
	database: OrderDatabase,
	observe: CoffeeShopFactObserver,
): QueryBus<ScriptResult> {
	return createQueryBus(
		[
			new GetOrderHandler(database, observe),
			new GetPickupScreenHandler(database, observe),
		],
		observe,
	);
}

export function connectToBothBuses(
	database: OrderDatabase,
	commandBus: CommandBus<ScriptResult>,
	queryBus: QueryBus<ScriptResult>,
	diagram: PatternGraph,
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	return {
		...connectToCommandBus(database, commandBus, diagram, observe),
		pickupCounter: new PickupCounter(
			new PickUpController(commandBus, observe),
			new GetOrderController(queryBus, observe),
			observe,
		),
		pickupScreen: new PickupScreen(
			new GetPickupScreenController(queryBus, observe),
			observe,
		),
	};
}
