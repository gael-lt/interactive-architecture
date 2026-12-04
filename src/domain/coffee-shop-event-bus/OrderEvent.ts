import type {
	CustomerName,
	OrderId,
} from "../coffee-shop-transaction-script/Order.ts";
import { Event } from "../event-bus/Event.ts";

export interface OrderEventDetails {
	readonly orderId: OrderId;
	readonly customerName: CustomerName;
}

export abstract class OrderEvent extends Event {
	public readonly orderId: OrderId;
	public readonly customerName: CustomerName;

	public constructor({ orderId, customerName }: OrderEventDetails) {
		super();
		this.orderId = orderId;
		this.customerName = customerName;
	}
}
