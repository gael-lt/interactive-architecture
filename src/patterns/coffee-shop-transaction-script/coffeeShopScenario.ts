import { Barista } from "../../domain/coffee-shop-transaction-script/Barista.ts";
import { CustomerNotifier } from "../../domain/coffee-shop-transaction-script/CustomerNotifier.ts";
import { GetOrderController } from "../../domain/coffee-shop-transaction-script/GetOrderController.ts";
import { GetPickupScreenController } from "../../domain/coffee-shop-transaction-script/GetPickupScreenController.ts";
import { MarkReadyController } from "../../domain/coffee-shop-transaction-script/MarkReadyController.ts";
import type {
	CustomerName,
	Drink,
	OrderId,
	OrderRow,
} from "../../domain/coffee-shop-transaction-script/Order.ts";
import { OrderCounter } from "../../domain/coffee-shop-transaction-script/OrderCounter.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import { PickUpController } from "../../domain/coffee-shop-transaction-script/PickUpController.ts";
import { PickupCounter } from "../../domain/coffee-shop-transaction-script/PickupCounter.ts";
import { PickupScreen } from "../../domain/coffee-shop-transaction-script/PickupScreen.ts";
import { PlaceOrderController } from "../../domain/coffee-shop-transaction-script/PlaceOrderController.ts";
import { StartPreparingController } from "../../domain/coffee-shop-transaction-script/StartPreparingController.ts";
import type { CoffeeShopFactObserver } from "../../domain/coffee-shop-transaction-script/types.ts";
import type {
	PatternAction,
	PatternComponentDescriptor,
	PatternEdgeDescriptor,
} from "../types.ts";
import {
	type CoffeeShopGraph,
	type CoffeeShopSnapshot,
	coffeeShopComponentIds,
} from "./types.ts";

export const seedOrders: readonly OrderRow[] = [
	{ id: "order-1", customerName: "Ada", drinks: ["latte"], status: "placed" },
	{
		id: "order-2",
		customerName: "Grace",
		drinks: ["espresso", "cappuccino"],
		status: "preparing",
	},
	{
		id: "order-3",
		customerName: "Linus",
		drinks: ["espresso"],
		status: "ready",
	},
];

const controllerIds = [
	coffeeShopComponentIds.placeOrder,
	coffeeShopComponentIds.startPreparing,
	coffeeShopComponentIds.markReady,
	coffeeShopComponentIds.pickUp,
	coffeeShopComponentIds.getOrder,
	coffeeShopComponentIds.getPickupScreen,
] as const;

export const coffeeShopComponents: readonly PatternComponentDescriptor[] = [
	{
		id: coffeeShopComponentIds.orderCounter,
		type: "OrderCounter",
		size: { width: 240, height: 196 },
	},
	{
		id: coffeeShopComponentIds.barista,
		type: "OrderDesk",
		size: { width: 240, height: 168 },
	},
	{
		id: coffeeShopComponentIds.pickupCounter,
		type: "OrderDesk",
		size: { width: 240, height: 168 },
	},
	{
		id: coffeeShopComponentIds.pickupScreen,
		type: "PickupScreen",
		size: { width: 240, height: 98 },
	},
	...controllerIds.map((id) => ({ id, type: "Controller" })),
	{ id: coffeeShopComponentIds.notifier, type: "CustomerNotifier" },
	{ id: coffeeShopComponentIds.database, type: "OrderDatabase" },
];

export const coffeeShopEdges: readonly PatternEdgeDescriptor[] = [
	connect(
		coffeeShopComponentIds.orderCounter,
		coffeeShopComponentIds.placeOrder,
	),
	connect(
		coffeeShopComponentIds.barista,
		coffeeShopComponentIds.startPreparing,
	),
	connect(coffeeShopComponentIds.barista, coffeeShopComponentIds.markReady),
	connect(coffeeShopComponentIds.pickupCounter, coffeeShopComponentIds.pickUp),
	connect(
		coffeeShopComponentIds.pickupCounter,
		coffeeShopComponentIds.getOrder,
	),
	connect(
		coffeeShopComponentIds.pickupScreen,
		coffeeShopComponentIds.getPickupScreen,
	),
	...controllerIds.map((id) => connect(id, coffeeShopComponentIds.database)),
	connect(coffeeShopComponentIds.markReady, coffeeShopComponentIds.notifier),
];

export function connect(source: string, target: string): PatternEdgeDescriptor {
	return { id: `${source}-to-${target}`, source, target };
}

export function createCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	const notifier = new CustomerNotifier(observe);

	return {
		orderCounter: new OrderCounter(
			new PlaceOrderController(database, observe),
			observe,
		),
		barista: new Barista(
			new StartPreparingController(database, observe),
			new MarkReadyController(database, notifier, observe),
			observe,
		),
		pickupCounter: new PickupCounter(
			new PickUpController(database, observe),
			new GetOrderController(database, observe),
			observe,
		),
		pickupScreen: new PickupScreen(
			new GetPickupScreenController(database, observe),
			observe,
		),
		database,
		components: coffeeShopComponents,
		edges: coffeeShopEdges,
	};
}

function createAction(
	callClient: (graph: CoffeeShopGraph) => Promise<unknown>,
): PatternAction<CoffeeShopGraph> {
	return {
		execute: async (graph) => {
			await callClient(graph);
		},
	};
}

export const coffeeShopActions = {
	placeOrder: (customerName: CustomerName, drinks: readonly Drink[]) =>
		createAction(({ orderCounter }) =>
			orderCounter.placeOrder(customerName, drinks),
		),
	startPreparing: (id: OrderId) =>
		createAction(({ barista }) => barista.startPreparing(id)),
	markReady: (id: OrderId) =>
		createAction(({ barista }) => barista.markReady(id)),
	pickUp: (id: OrderId) =>
		createAction(({ pickupCounter }) => pickupCounter.pickUp(id)),
	getOrder: (id: OrderId) =>
		createAction(({ pickupCounter }) => pickupCounter.getOrder(id)),
	getPickupScreen: () =>
		createAction(({ pickupScreen }) => pickupScreen.getPickupScreen()),
};

export function captureCoffeeShopSnapshot(
	graph: CoffeeShopGraph,
): CoffeeShopSnapshot {
	return {
		orders: graph.database.captureOrders(),
		lastResult: null,
		lastNotification: null,
	};
}
