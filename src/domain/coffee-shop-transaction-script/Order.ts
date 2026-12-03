export type OrderId = string;
export type CustomerName = string;

export const DRINKS = ["espresso", "latte", "cappuccino"] as const;
export type Drink = (typeof DRINKS)[number];

export type OrderStatus = "placed" | "preparing" | "ready" | "picked-up";

export interface OrderRow {
	readonly id: OrderId;
	readonly customerName: CustomerName;
	readonly drinks: readonly Drink[];
	readonly status: OrderStatus;
}

export function cloneOrder(order: OrderRow): OrderRow {
	return { ...order, drinks: [...order.drinks] };
}
