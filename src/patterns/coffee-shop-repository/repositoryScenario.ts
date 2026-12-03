import { MarkReadyController } from "../../domain/coffee-shop-repository/MarkReadyController.ts";
import { OrderRepository } from "../../domain/coffee-shop-repository/OrderRepository.ts";
import { PickUpController } from "../../domain/coffee-shop-repository/PickUpController.ts";
import { PlaceOrderController } from "../../domain/coffee-shop-repository/PlaceOrderController.ts";
import { StartPreparingController } from "../../domain/coffee-shop-repository/StartPreparingController.ts";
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
	controllerIdsUsingOrder,
	domainModelComponents,
	domainModelEdges,
} from "../coffee-shop-domain-model/domainModelScenario.ts";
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
} from "../types.ts";

export const repositoryComponents: readonly PatternComponentDescriptor[] = [
	...domainModelComponents,
	{
		id: coffeeShopComponentIds.repository,
		type: "Repository",
		size: { width: 160, height: 43 },
	},
];

export const repositoryEdges: readonly PatternEdgeDescriptor[] = [
	...domainModelEdges.filter((edge) => !bypassesRepository(edge)),
	...controllerIdsUsingOrder.map((id) =>
		connect(id, coffeeShopComponentIds.repository),
	),
	connect(coffeeShopComponentIds.repository, coffeeShopComponentIds.database),
];

function bypassesRepository({ source, target }: PatternEdgeDescriptor) {
	return (
		target === coffeeShopComponentIds.database &&
		controllerIdsUsingOrder.includes(source)
	);
}

export function createRepositoryCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	const orders = new OrderRepository(database, observe);
	const notifier = new CustomerNotifier(observe);

	return {
		orderCounter: new OrderCounter(
			new PlaceOrderController(orders, observe),
			observe,
		),
		barista: new Barista(
			new StartPreparingController(orders, observe),
			new MarkReadyController(orders, notifier, observe),
			observe,
		),
		pickupCounter: new PickupCounter(
			new PickUpController(orders, observe),
			new GetOrderController(database, observe),
			observe,
		),
		pickupScreen: new PickupScreen(
			new GetPickupScreenController(database, observe),
			observe,
		),
		database,
		components: repositoryComponents,
		edges: repositoryEdges,
	};
}
