import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type { ScriptResult } from "../coffee-shop-transaction-script/types.ts";
import { Query } from "../query-bus/Query.ts";

export class GetOrder extends Query<ScriptResult> {
	public readonly type = "GetOrder";
	public readonly orderId: OrderId;

	public constructor(orderId: OrderId) {
		super();
		this.orderId = orderId;
	}
}
