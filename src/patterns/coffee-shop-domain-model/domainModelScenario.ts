import { MarkReadyController } from "../../domain/coffee-shop-domain-model/MarkReadyController.ts";
import { PickUpController } from "../../domain/coffee-shop-domain-model/PickUpController.ts";
import { PlaceOrderController } from "../../domain/coffee-shop-domain-model/PlaceOrderController.ts";
import { StartPreparingController } from "../../domain/coffee-shop-domain-model/StartPreparingController.ts";
import { Barista } from "../../domain/coffee-shop-transaction-script/Barista.ts";
import { CustomerNotifier } from "../../domain/coffee-shop-transaction-script/CustomerNotifier.ts";
import { GetOrderController } from "../../domain/coffee-shop-transaction-script/GetOrderController.ts";
import { GetPickupScreenController } from "../../domain/coffee-shop-transaction-script/GetPickupScreenController.ts";
import { OrderCounter } from "../../domain/coffee-shop-transaction-script/OrderCounter.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import { PickupCounter } from "../../domain/coffee-shop-transaction-script/PickupCounter.ts";
import { PickupScreen } from "../../domain/coffee-shop-transaction-script/PickupScreen.ts";
import type { CoffeeShopFactObserver } from "../../domain/coffee-shop-transaction-script/types.ts";
import {
	coffeeShopComponents,
	coffeeShopEdges,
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
} from "../types.ts";

export const controllerIdsUsingOrder: readonly string[] = [
	coffeeShopComponentIds.placeOrder,
	coffeeShopComponentIds.startPreparing,
	coffeeShopComponentIds.markReady,
	coffeeShopComponentIds.pickUp,
];

export const domainModelComponents: readonly PatternComponentDescriptor[] = [
	{
		id: coffeeShopComponentIds.order,
		type: "Aggregate",
		size: { width: 240, height: 60 },
	},
	...coffeeShopComponents,
];

export const domainModelEdges: readonly PatternEdgeDescriptor[] = [
	...controllerIdsUsingOrder.map((id) =>
		connect(id, coffeeShopComponentIds.order),
	),
	...coffeeShopEdges,
];

export function createDomainModelCoffeeShopGraph(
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
		components: domainModelComponents,
		edges: domainModelEdges,
	};
}
