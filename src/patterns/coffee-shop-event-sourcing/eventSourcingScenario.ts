import { OrderMarkedReady } from "../../domain/coffee-shop-event-bus/OrderMarkedReady.ts";
import { OrderPickedUp } from "../../domain/coffee-shop-event-bus/OrderPickedUp.ts";
import { OrderPlaced } from "../../domain/coffee-shop-event-bus/OrderPlaced.ts";
import { PreparationStarted } from "../../domain/coffee-shop-event-bus/PreparationStarted.ts";
import { EventSourcedOrderRepository } from "../../domain/coffee-shop-event-sourcing/EventSourcedOrderRepository.ts";
import { OrderEventTable } from "../../domain/coffee-shop-event-sourcing/OrderEventTable.ts";
import type { OrderStatus } from "../../domain/coffee-shop-transaction-script/Order.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import type { CoffeeShopFactObserver } from "../../domain/coffee-shop-transaction-script/types.ts";
import {
	captureProjectionSnapshot,
	connectProjections,
} from "../coffee-shop-projection/projectionScenario.ts";
import { seedOrders } from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import type { EventSourcingGraph, EventSourcingSnapshot } from "./types.ts";

const DATABASE_SIZE = { width: 500, height: 294 };

const lifecycle: readonly OrderStatus[] = [
	"placed",
	"preparing",
	"ready",
	"picked-up",
];
const eventTypes = [
	OrderPlaced,
	PreparationStarted,
	OrderMarkedReady,
	OrderPickedUp,
];

export const seedEvents = seedOrders.flatMap(({ id, status, ...details }) =>
	eventTypes
		.slice(0, lifecycle.indexOf(status) + 1)
		.map((EventType) => new EventType({ orderId: id, ...details })),
);

export function createEventSourcingCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): EventSourcingGraph {
	const database = new OrderDatabase([], observe);
	const eventTable = new OrderEventTable(database, seedEvents, observe);
	const orders = new EventSourcedOrderRepository(eventTable, observe);
	const graph = connectProjections(database, eventTable, orders, observe);

	return {
		...graph,
		components: graph.components.map((component) =>
			component.id === coffeeShopComponentIds.database
				? { ...component, size: DATABASE_SIZE }
				: component,
		),
		eventTable,
	};
}

export function captureEventSourcingSnapshot(
	graph: EventSourcingGraph,
): EventSourcingSnapshot {
	return {
		...captureProjectionSnapshot(graph),
		events: graph.eventTable.captureEvents(),
	};
}
