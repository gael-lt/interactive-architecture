import type { OrderStatus } from "../coffee-shop-transaction-script/Order.ts";

export const statusByEventType: ReadonlyMap<string, OrderStatus> = new Map([
	["OrderPlaced", "placed"],
	["PreparationStarted", "preparing"],
	["OrderMarkedReady", "ready"],
	["OrderPickedUp", "picked-up"],
]);
