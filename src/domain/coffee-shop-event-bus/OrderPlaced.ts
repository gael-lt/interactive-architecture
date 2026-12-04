import type { Drink } from "../coffee-shop-transaction-script/Order.ts";
import { OrderEvent, type OrderEventDetails } from "./OrderEvent.ts";

interface OrderPlacedDetails extends OrderEventDetails {
	readonly drinks: readonly Drink[];
}

export class OrderPlaced extends OrderEvent {
	public readonly type = "OrderPlaced";
	public readonly drinks: readonly Drink[];

	public constructor(details: OrderPlacedDetails) {
		super(details);
		this.drinks = details.drinks;
	}
}

export function isOrderPlaced(event: OrderEvent): event is OrderPlaced {
	return event.type === "OrderPlaced";
}
