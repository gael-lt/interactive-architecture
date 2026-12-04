import { MarkReadyController } from "../../domain/coffee-shop-command-bus/MarkReadyController.ts";
import { MarkReadyHandler } from "../../domain/coffee-shop-command-bus/MarkReadyHandler.ts";
import type { OrderResultFactory } from "../../domain/coffee-shop-command-bus/OrderCommandHandler.ts";
import { PickUpController } from "../../domain/coffee-shop-command-bus/PickUpController.ts";
import { PickUpHandler } from "../../domain/coffee-shop-command-bus/PickUpHandler.ts";
import { PlaceOrderController } from "../../domain/coffee-shop-command-bus/PlaceOrderController.ts";
import { PlaceOrderHandler } from "../../domain/coffee-shop-command-bus/PlaceOrderHandler.ts";
import { StartPreparingController } from "../../domain/coffee-shop-command-bus/StartPreparingController.ts";
import { StartPreparingHandler } from "../../domain/coffee-shop-command-bus/StartPreparingHandler.ts";
import { OrderRepository } from "../../domain/coffee-shop-repository/OrderRepository.ts";
import type { Orders } from "../../domain/coffee-shop-repository/Orders.ts";
import { Barista } from "../../domain/coffee-shop-transaction-script/Barista.ts";
import { CustomerNotifier } from "../../domain/coffee-shop-transaction-script/CustomerNotifier.ts";
import { GetOrderController } from "../../domain/coffee-shop-transaction-script/GetOrderController.ts";
import { GetPickupScreenController } from "../../domain/coffee-shop-transaction-script/GetPickupScreenController.ts";
import { OrderCounter } from "../../domain/coffee-shop-transaction-script/OrderCounter.ts";
import { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import { PickupCounter } from "../../domain/coffee-shop-transaction-script/PickupCounter.ts";
import { PickupScreen } from "../../domain/coffee-shop-transaction-script/PickupScreen.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import { CommandBus } from "../../domain/command-bus/CommandBus.ts";
import {
	repositoryComponents,
	repositoryEdges,
} from "../coffee-shop-repository/repositoryScenario.ts";
import { seedOrders } from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import {
	type CoffeeShopGraph,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type {
	PatternComponentDescriptor,
	PatternEdgeDescriptor,
	PatternGraph,
} from "../types.ts";
import { routeThroughBus } from "./routeThroughBus.ts";

const handlerIdByControllerId: ReadonlyMap<string, string> = new Map([
	[coffeeShopComponentIds.placeOrder, coffeeShopComponentIds.placeOrderHandler],
	[
		coffeeShopComponentIds.startPreparing,
		coffeeShopComponentIds.startPreparingHandler,
	],
	[coffeeShopComponentIds.markReady, coffeeShopComponentIds.markReadyHandler],
	[coffeeShopComponentIds.pickUp, coffeeShopComponentIds.pickUpHandler],
]);

export const commandControllerIds = [...handlerIdByControllerId.keys()];
export const commandHandlerIds = [...handlerIdByControllerId.values()];

export const commandBusComponents: readonly PatternComponentDescriptor[] = [
	...repositoryComponents,
	{
		id: coffeeShopComponentIds.commandBus,
		type: "CommandBus",
		size: { width: 200, height: 80 },
	},
	...commandHandlerIds.map((id) => ({
		id,
		type: "CommandHandler",
		size: { width: 180, height: 43 },
	})),
];

export const commandBusEdges: readonly PatternEdgeDescriptor[] =
	routeThroughBus(
		repositoryEdges,
		coffeeShopComponentIds.commandBus,
		handlerIdByControllerId,
	);

export function registerHandlers(
	commandBus: CommandBus<ScriptResult>,
	database: OrderDatabase,
	observe: CoffeeShopFactObserver,
): void {
	const orders = new OrderRepository(database, observe);
	registerSharedHandlers(commandBus, orders, observe);
	commandBus.register(
		new MarkReadyHandler(orders, new CustomerNotifier(observe), observe),
	);
}

export function registerSharedHandlers(
	commandBus: CommandBus<ScriptResult>,
	orders: Orders,
	observe: CoffeeShopFactObserver,
	toResult?: OrderResultFactory,
): void {
	commandBus.register(new PlaceOrderHandler(orders, observe, toResult));
	commandBus.register(new StartPreparingHandler(orders, observe, toResult));
	commandBus.register(new PickUpHandler(orders, observe, toResult));
}

export function createCommandBusCoffeeShopGraph(
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	const database = new OrderDatabase(seedOrders, observe);
	const commandBus = new CommandBus<ScriptResult>(observe);
	registerHandlers(commandBus, database, observe);

	return connectToCommandBus(
		database,
		commandBus,
		{ components: commandBusComponents, edges: commandBusEdges },
		observe,
	);
}

export function connectToCommandBus(
	database: OrderDatabase,
	commandBus: CommandBus<ScriptResult>,
	diagram: PatternGraph,
	observe: CoffeeShopFactObserver,
): CoffeeShopGraph {
	return {
		orderCounter: new OrderCounter(
			new PlaceOrderController(commandBus, observe),
			observe,
		),
		barista: new Barista(
			new StartPreparingController(commandBus, observe),
			new MarkReadyController(commandBus, observe),
			observe,
		),
		pickupCounter: new PickupCounter(
			new PickUpController(commandBus, observe),
			new GetOrderController(database, observe),
			observe,
		),
		pickupScreen: new PickupScreen(
			new GetPickupScreenController(database, observe),
			observe,
		),
		database,
		...diagram,
	};
}
