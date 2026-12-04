import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";

export interface ReadModelRow<Value extends string = string> {
	readonly id: OrderId;
	readonly value: Value;
}
