import type { OrderDetails } from "../coffee-shop-domain-model/Order.ts";
import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import { isOrderPlaced } from "../coffee-shop-event-bus/OrderPlaced.ts";
import { statusByEventType } from "../coffee-shop-event-bus/statusByEventType.ts";

export function replayOrder(
	events: readonly OrderEvent[],
): OrderDetails | undefined {
	return events.reduce<OrderDetails | undefined>(applyEvent, undefined);
}

function applyEvent(
	order: OrderDetails | undefined,
	event: OrderEvent,
): OrderDetails | undefined {
	if (isOrderPlaced(event)) {
		const { orderId, customerName, drinks } = event;
		return { orderId, customerName, drinks, status: "placed" };
	}
	const status = statusByEventType.get(event.type);
	return order && status ? { ...order, status } : order;
}
