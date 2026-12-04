import { LoggingMiddleware } from "../../domain/bus-middleware/LoggingMiddleware.ts";
import { MiddlewareCommandBus } from "../../domain/bus-middleware/MiddlewareCommandBus.ts";
import type { TransactionalStore } from "../../domain/coffee-shop-bus-middleware/TransactionalStore.ts";
import { TransactionMiddleware } from "../../domain/coffee-shop-bus-middleware/TransactionMiddleware.ts";
import { MarkReadyHandler } from "../../domain/coffee-shop-event-bus/MarkReadyHandler.ts";
import { NotifyCustomerWhenOrderIsReady } from "../../domain/coffee-shop-event-bus/NotifyCustomerWhenOrderIsReady.ts";
import { PublishingMiddleware } from "../../domain/coffee-shop-event-bus/PublishingMiddleware.ts";
import { toOrderResultWithEvents } from "../../domain/coffee-shop-event-bus/toOrderResultWithEvents.ts";
import { OrderRepository } from "../../domain/coffee-shop-repository/OrderRepository.ts";
import type { Orders } from "../../domain/coffee-shop-repository/Orders.ts";
import { CustomerNotifier } from "../../domain/coffee-shop-transaction-script/CustomerNotifier.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import { EventBus } from "../../domain/event-bus/EventBus.ts";
import { registerSharedHandlers } from "../coffee-shop-command-bus/commandBusScenario.ts";
import {
	connectToBothBuses,
	createDatabaseQueryBus,
	queryBusDiagram,
} from "../coffee-shop-query-bus/queryBusScenario.ts";
import {
	connect,
	seedOrders,
} from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import {
	type CoffeeShopGraph,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type {
	PatternComponentDescriptor,
	PatternEdgeDescriptor,
	PatternGraph,
} from "../types.ts";

const publishingMiddleware: PatternComponentDescriptor = {
	id: coffeeShopComponentIds.publishingMiddleware,
	type: "Middleware",
	size: { width: 200, height: 84 },
	below: coffeeShopComponentIds.commandBus,
};

const eventComponents: readonly PatternComponentDescriptor[] = [
	{
		id: coffeeShopComponentIds.eventBus,
		type: "EventBus",
		size: { width: 200, height: 80 },
	},
	{
		id: coffeeShopComponentIds.notifyCustomer,
		type: "Subscriber",
		size: { width: 240, height: 43 },
	},
];

const componentsInsertedBefore: ReadonlyMap<
	string,
	readonly PatternComponentDescriptor[]
> = new Map([
	[coffeeShopComponentIds.transactionMiddleware, [publishingMiddleware]],
	[coffeeShopComponentIds.queryBus, eventComponents],
]);

export const eventBusDiagram: PatternGraph = {
	components: queryBusDiagram.components.flatMap((component) => [
		...(componentsInsertedBefore.get(component.id) ?? []),
		component,
	]),
	edges: [
		...queryBusDiagram.edges.filter((edge) => !notifiesCustomer(edge)),
		connect(
			coffeeShopComponentIds.commandBus,
			coffeeShopComponentIds.publishingMiddleware,
		),
		connect(
			coffeeShopComponentIds.publishingMiddleware,
			coffeeShopComponentIds.eventBus,
		),
		connect(
			coffeeShopComponentIds.eventBus,
			coffeeShopComponentIds.notifyCustomer,
		),
		connect(
			coffeeShopComponentIds.notifyCustomer,
			coffeeShopComponentIds.notifier,
		),
	],
};

function notifiesCustomer({ target }: PatternEdgeDescriptor): boolean {
	return target === coffeeShopComponentIds.notifier;
}

export function createEventBus(observe: CoffeeShopFactObserver): EventBus {
	const eventBus = new EventBus(observe);
	eventBus.register(
		new NotifyCustomerWhenOrderIsReady(new CustomerNotifier(observe), observe),
	);
	return eventBus;
}

export function createPublishingCommandBus<Savepoint>(
	store: TransactionalStore<Savepoint>,
	orders: Orders,
	eventBus: EventBus,
	observe: CoffeeShopFactObserver,
): MiddlewareCommandBus<ScriptResult> {
	const commandBus = new MiddlewareCommandBus<ScriptResult>(
		[
			new LoggingMiddleware(observe),
			new PublishingMiddleware(eventBus, observe),
			new TransactionMiddleware(store, observe),
		],
		observe,
	);
	registerSharedHandlers(commandBus, orders, observe, toOrderResultWithEvents);
	commandBus.register(new MarkReadyHandler(orders, observe));
	return commandBus;
}

export function createEventBusCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	return connectToBothBuses(
		database,
		createPublishingCommandBus(
			database,
			new OrderRepository(database, observe),
			createEventBus(observe),
			observe,
		),
		createDatabaseQueryBus(database, observe),
		eventBusDiagram,
		observe,
	);
}
