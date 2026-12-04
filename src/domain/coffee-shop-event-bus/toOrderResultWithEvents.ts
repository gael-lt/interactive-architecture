import type { Order } from "../coffee-shop-domain-model/Order.ts";
import { toOrderResult } from "../coffee-shop-repository/toOrderResult.ts";
import type { OrderResult } from "../coffee-shop-transaction-script/types.ts";

export function toOrderResultWithEvents(order: Order): OrderResult {
	return { ...toOrderResult(order), events: order.recordedEvents };
}
