import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import { Command } from "../command-bus/Command.ts";

export class MarkReady extends Command {
	public readonly type = "MarkReady";
	public readonly orderId: OrderId;

	public constructor(orderId: OrderId) {
		super();
		this.orderId = orderId;
	}
}
