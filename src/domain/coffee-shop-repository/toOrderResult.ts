import type { Order } from "../coffee-shop-domain-model/Order.ts";
import type { OrderResult } from "../coffee-shop-transaction-script/types.ts";

export function toOrderResult(order: Order): OrderResult {
	const { orderId, customerName, drinks, status } = order;
	return {
		kind: "order",
		order: { id: orderId, customerName, drinks, status },
	};
}
