import { LoggingMiddleware } from "../../domain/bus-middleware/LoggingMiddleware.ts";
import { MiddlewareCommandBus } from "../../domain/bus-middleware/MiddlewareCommandBus.ts";
import { TransactionMiddleware } from "../../domain/coffee-shop-bus-middleware/TransactionMiddleware.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import {
	commandBusComponents,
	commandBusEdges,
	connectToCommandBus,
	registerHandlers,
} from "../coffee-shop-command-bus/commandBusScenario.ts";
import {
	connect,
	seedOrders,
} from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import {
	type CoffeeShopGraph,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type { PatternComponentDescriptor, PatternGraph } from "../types.ts";

const middlewareComponents: readonly PatternComponentDescriptor[] = [
	{
		id: coffeeShopComponentIds.loggingMiddleware,
		type: "Middleware",
		size: { width: 200, height: 84 },
		below: coffeeShopComponentIds.commandBus,
	},
	{
		id: coffeeShopComponentIds.transactionMiddleware,
		type: "Middleware",
		size: { width: 200, height: 84 },
		below: coffeeShopComponentIds.commandBus,
	},
];

export const busMiddlewareDiagram: PatternGraph = {
	components: [...commandBusComponents, ...middlewareComponents],
	edges: [
		...commandBusEdges,
		...middlewareComponents.map(({ id }) =>
			connect(coffeeShopComponentIds.commandBus, id),
		),
		connect(
			coffeeShopComponentIds.transactionMiddleware,
			coffeeShopComponentIds.database,
		),
	],
};

export function createBusMiddlewareCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	return connectToCommandBus(
		database,
		createMiddlewareCommandBus(database, observe),
		busMiddlewareDiagram,
		observe,
	);
}

export function createMiddlewareCommandBus(
	database: OrderDatabase,
	observe: CoffeeShopFactObserver,
): MiddlewareCommandBus<ScriptResult> {
	const commandBus = new MiddlewareCommandBus<ScriptResult>(
		[
			new LoggingMiddleware(observe),
			new TransactionMiddleware(database, observe),
		],
		observe,
	);
	registerHandlers(commandBus, database, observe);
	return commandBus;
}
