import type {
	CustomerName,
	Drink,
} from "../coffee-shop-transaction-script/Order.ts";
import { Command } from "../command-bus/Command.ts";

export class PlaceOrder extends Command {
	public readonly type = "PlaceOrder";
	public readonly customerName: CustomerName;
	public readonly drinks: readonly Drink[];

	public constructor(customerName: CustomerName, drinks: readonly Drink[]) {
		super();
		this.customerName = customerName;
		this.drinks = drinks;
	}
}
