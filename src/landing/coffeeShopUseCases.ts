export interface Reaction {
	readonly policy: string;
	readonly command: string;
	readonly externalSystem: string;
	readonly event: string;
}

export interface UseCase {
	readonly person: string;
	readonly readModels: readonly string[];
	readonly command: string;
	readonly aggregate: string;
	readonly rule: string;
	readonly event: string;
	readonly reaction?: Reaction;
}

export const coffeeShopUseCases: readonly UseCase[] = [
	{
		person: "Customer",
		readModels: [],
		command: "Place order",
		aggregate: "Order",
		rule: "Needs at least one drink",
		event: "Order placed",
	},
	{
		person: "Barista",
		readModels: ["Order status"],
		command: "Start preparing",
		aggregate: "Order",
		rule: "Must be placed",
		event: "Preparation started",
	},
	{
		person: "Barista",
		readModels: ["Order status"],
		command: "Mark ready",
		aggregate: "Order",
		rule: "Must be preparing",
		event: "Order marked ready",
		reaction: {
			policy: "Whenever an order is ready, notify the customer",
			command: "Notify customer",
			externalSystem: "Customer notifier",
			event: "Customer notified",
		},
	},
	{
		person: "Customer",
		readModels: ["Pickup screen", "Order status"],
		command: "Pick up",
		aggregate: "Order",
		rule: "Must be ready",
		event: "Order picked up",
	},
];
