import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import { Command } from "../command-bus/Command.ts";

export class StartPreparing extends Command {
	public readonly type = "StartPreparing";
	public readonly orderId: OrderId;

	public constructor(orderId: OrderId) {
		super();
		this.orderId = orderId;
	}
}
