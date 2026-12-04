import type { TransactionalStore } from "../../domain/coffee-shop-bus-middleware/TransactionalStore.ts";
import { GetOrderHandler } from "../../domain/coffee-shop-projection/GetOrderHandler.ts";
import { GetPickupScreenHandler } from "../../domain/coffee-shop-projection/GetPickupScreenHandler.ts";
import { OrderStatusProjection } from "../../domain/coffee-shop-projection/OrderStatusProjection.ts";
import { PickupScreenProjection } from "../../domain/coffee-shop-projection/PickupScreenProjection.ts";
import { ReadModelTable } from "../../domain/coffee-shop-projection/ReadModelTable.ts";
import { OrderRepository } from "../../domain/coffee-shop-repository/OrderRepository.ts";
import type { Orders } from "../../domain/coffee-shop-repository/Orders.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import type { CoffeeShopFactObserver } from "../../domain/coffee-shop-transaction-script/types.ts";
import {
	createEventBus,
	createPublishingCommandBus,
	eventBusDiagram,
} from "../coffee-shop-event-bus/eventBusScenario.ts";
import {
	connectToBothBuses,
	createQueryBus,
} from "../coffee-shop-query-bus/queryBusScenario.ts";
import {
	captureCoffeeShopSnapshot,
	connect,
	seedOrders,
} from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import type { PatternComponentDescriptor, PatternGraph } from "../types.ts";
import {
	type ProjectionGraph,
	type ProjectionSnapshot,
	readModelNames,
} from "./types.ts";

const DATABASE_SIZE = { width: 360, height: 250 };

const projectionIds = [
	coffeeShopComponentIds.orderStatusProjection,
	coffeeShopComponentIds.pickupScreenProjection,
];

const projectionComponents: readonly PatternComponentDescriptor[] =
	projectionIds.map((id) => ({
		id,
		type: "Projection",
		size: { width: 200, height: 43 },
	}));

const diagram: PatternGraph = {
	components: eventBusDiagram.components.flatMap((component) => {
		switch (component.id) {
			case coffeeShopComponentIds.queryBus:
				return [...projectionComponents, component];
			case coffeeShopComponentIds.database:
				return [{ ...component, size: DATABASE_SIZE }];
			default:
				return [component];
		}
	}),
	edges: [
		...eventBusDiagram.edges,
		...projectionIds.flatMap((id) => [
			connect(coffeeShopComponentIds.eventBus, id),
			connect(id, coffeeShopComponentIds.database),
		]),
	],
};

function createReadModels(
	database: OrderDatabase,
	observe: CoffeeShopFactObserver,
) {
	const readyOrders = seedOrders.filter(({ status }) => status === "ready");
	return {
		orderStatus: new ReadModelTable(
			database,
			readModelNames.orderStatus,
			seedOrders.map(({ id, status }) => ({ id, value: status })),
			observe,
		),
		pickupScreen: new ReadModelTable(
			database,
			readModelNames.pickupScreen,
			readyOrders.map(({ id, customerName }) => ({ id, value: customerName })),
			observe,
		),
	};
}

export function createProjectionCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): ProjectionGraph {
	const database = new OrderDatabase(seedOrders, observe);
	const orders = new OrderRepository(database, observe);
	return connectProjections(database, database, orders, observe);
}

export function connectProjections<Savepoint>(
	database: OrderDatabase,
	store: TransactionalStore<Savepoint>,
	orders: Orders,
	observe: CoffeeShopFactObserver,
): ProjectionGraph {
	const { orderStatus, pickupScreen } = createReadModels(database, observe);
	const eventBus = createEventBus(observe);
	eventBus.register(new OrderStatusProjection(orderStatus, observe));
	eventBus.register(new PickupScreenProjection(pickupScreen, observe));
	const queryBus = createQueryBus(
		[
			new GetOrderHandler(orderStatus, observe),
			new GetPickupScreenHandler(pickupScreen, observe),
		],
		observe,
	);

	return {
		...connectToBothBuses(
			database,
			createPublishingCommandBus(store, orders, eventBus, observe),
			queryBus,
			diagram,
			observe,
		),
		readModels: [orderStatus, pickupScreen],
	};
}

export function captureProjectionSnapshot(
	graph: ProjectionGraph,
): ProjectionSnapshot {
	return {
		...captureCoffeeShopSnapshot(graph),
		readModelRows: Object.fromEntries(
			graph.readModels.map((table) => [table.name, table.captureRows()]),
		),
	};
}
