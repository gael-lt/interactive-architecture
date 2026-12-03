import type { CustomerName, Drink, OrderRow } from "./Order.ts";
import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class PlaceOrderController extends ScriptController {
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PlaceOrderController", observe);
		this.database = database;
	}

	public async placeOrder(
		customerName: CustomerName,
		drinks: readonly Drink[],
	): Promise<ScriptResult> {
		this.receive("I need to check that the order has a drink");
		if (drinks.length === 0) {
			return this.reject("an order needs at least one drink");
		}
		this.accept("the order has at least one drink, so I can create it");

		const order: OrderRow = {
			id: this.database.nextOrderId(),
			customerName,
			drinks,
			status: "placed",
		};
		this.ask(this.database, `to save ${order.id} as "placed"`);
		await this.database.saveOrder(order);
		return this.reply({ kind: "order", order });
	}
}
