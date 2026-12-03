import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import { Command } from "../command-bus/Command.ts";

export class PickUp extends Command {
	public readonly type = "PickUp";
	public readonly orderId: OrderId;

	public constructor(orderId: OrderId) {
		super();
		this.orderId = orderId;
	}
}
