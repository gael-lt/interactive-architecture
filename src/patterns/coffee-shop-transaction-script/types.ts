import type { Barista } from "../../domain/coffee-shop-transaction-script/Barista.ts";
import type { OrderRow } from "../../domain/coffee-shop-transaction-script/Order.ts";
import type { OrderCounter } from "../../domain/coffee-shop-transaction-script/OrderCounter.ts";
import type { OrderDatabase } from "../../domain/coffee-shop-transaction-script/OrderDatabase.ts";
import type { PickupCounter } from "../../domain/coffee-shop-transaction-script/PickupCounter.ts";
import type { PickupScreen } from "../../domain/coffee-shop-transaction-script/PickupScreen.ts";
import type {
	CoffeeShopFact,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const coffeeShopComponentIds = {
	orderCounter: "OrderCounter",
	barista: "Barista",
	pickupCounter: "PickupCounter",
	pickupScreen: "PickupScreen",
	placeOrder: "PlaceOrderController",
	startPreparing: "StartPreparingController",
	markReady: "MarkReadyController",
	pickUp: "PickUpController",
	getOrder: "GetOrderController",
	getPickupScreen: "GetPickupScreenController",
	commandBus: "CommandBus",
	loggingMiddleware: "LoggingMiddleware",
	publishingMiddleware: "PublishingMiddleware",
	transactionMiddleware: "TransactionMiddleware",
	placeOrderHandler: "PlaceOrderHandler",
	startPreparingHandler: "StartPreparingHandler",
	markReadyHandler: "MarkReadyHandler",
	pickUpHandler: "PickUpHandler",
	queryBus: "QueryBus",
	queryLoggingMiddleware: "QueryLoggingMiddleware",
	getOrderHandler: "GetOrderHandler",
	getPickupScreenHandler: "GetPickupScreenHandler",
	eventBus: "EventBus",
	notifyCustomer: "NotifyCustomerWhenOrderIsReady",
	pickupScreenProjection: "PickupScreenProjection",
	orderStatusProjection: "OrderStatusProjection",
	order: "Order",
	repository: "OrderRepository",
	notifier: "CustomerNotifier",
	database: "OrderDatabase",
} as const;

export type CoffeeShopEvent = SemanticEvent<
	CoffeeShopFact["kind"],
	CoffeeShopFact
>;

export interface ClientResult {
	readonly clientId: string;
	readonly result: ScriptResult;
}

export interface CoffeeShopSnapshot {
	readonly orders: readonly OrderRow[];
	readonly lastResult: ClientResult | null;
	readonly lastNotification: string | null;
}

export type CoffeeShopSceneState = PatternSceneState<CoffeeShopEvent> &
	CoffeeShopSnapshot;

export interface CoffeeShopGraph extends PatternGraph {
	readonly orderCounter: OrderCounter;
	readonly barista: Barista;
	readonly pickupCounter: PickupCounter;
	readonly pickupScreen: PickupScreen;
	readonly database: OrderDatabase;
}
