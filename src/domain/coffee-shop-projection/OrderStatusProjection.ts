import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import { statusByEventType } from "../coffee-shop-event-bus/statusByEventType.ts";
import type { OrderStatus } from "../coffee-shop-transaction-script/Order.ts";
import type { CoffeeShopFactObserver } from "../coffee-shop-transaction-script/types.ts";
import type { Event } from "../event-bus/Event.ts";
import { OrderProjection } from "./OrderProjection.ts";
import type { ReadModelTable } from "./ReadModelTable.ts";

export class OrderStatusProjection extends OrderProjection<OrderStatus> {
	public constructor(
		table: ReadModelTable<OrderStatus>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderStatusProjection", table, observe);
	}

	public shouldHandle(event: Event): event is OrderEvent {
		return statusByEventType.has(event.type);
	}

	protected async project({ orderId, type }: OrderEvent): Promise<void> {
		const status = statusByEventType.get(type);
		if (!status) {
			return;
		}
		this.decide(`${type} means that ${orderId} is now "${status}"`);
		await this.table.save(orderId, status);
	}
}
