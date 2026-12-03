import type { Order } from "../coffee-shop-domain-model/Order.ts";
import type { ScriptResult } from "../coffee-shop-transaction-script/types.ts";

export function toOrderResult(order: Order): ScriptResult {
	const { orderId, customerName, drinks, status } = order;
	return {
		kind: "order",
		order: { id: orderId, customerName, drinks, status },
	};
}
