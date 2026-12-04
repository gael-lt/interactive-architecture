import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import type { CustomerName } from "../coffee-shop-transaction-script/Order.ts";
import type { CoffeeShopFactObserver } from "../coffee-shop-transaction-script/types.ts";
import type { Event } from "../event-bus/Event.ts";
import { OrderProjection } from "./OrderProjection.ts";
import type { ReadModelTable } from "./ReadModelTable.ts";

const ARRIVAL = "OrderMarkedReady";
const DEPARTURE = "OrderPickedUp";

export class PickupScreenProjection extends OrderProjection<CustomerName> {
	public constructor(
		table: ReadModelTable<CustomerName>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PickupScreenProjection", table, observe);
	}

	public shouldHandle(event: Event): event is OrderEvent {
		return event.type === ARRIVAL || event.type === DEPARTURE;
	}

	protected project(event: OrderEvent): Promise<void> {
		return event.type === ARRIVAL ? this.show(event) : this.hide(event);
	}

	private show({ orderId, customerName }: OrderEvent): Promise<void> {
		this.decide(`${orderId} is ready, so the screen must show ${customerName}`);
		return this.table.save(orderId, customerName);
	}

	private hide({ orderId, customerName }: OrderEvent): Promise<void> {
		this.decide(`${orderId} is gone, so the screen must hide ${customerName}`);
		return this.table.remove(orderId);
	}
}
