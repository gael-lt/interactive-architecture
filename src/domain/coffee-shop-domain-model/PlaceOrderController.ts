import type {
	CustomerName,
	Drink,
	OrderRow,
} from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import { ORDER_COMPONENT, Order } from "./Order.ts";
import { OrderController } from "./OrderController.ts";

export class PlaceOrderController extends OrderController {
	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PlaceOrderController", database, observe);
	}

	public async placeOrder(
		customerName: CustomerName,
		drinks: readonly Drink[],
	): Promise<ScriptResult> {
		this.receive("I need a new order");
		this.ask(ORDER_COMPONENT, `to start an order for ${customerName}`);
		const decision = Order.place(
			{ orderId: this.database.nextOrderId(), customerName, drinks },
			this.observeOrder,
		);
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		const { order } = decision;
		this.map("turn the Order into a row");
		const row: OrderRow = {
			id: order.orderId,
			customerName: order.customerName,
			drinks: order.drinks,
			status: order.status,
		};
		this.ask(this.database, `to save ${row.id} as "${row.status}"`);
		await this.database.saveOrder(row);
		return this.reply({ kind: "order", order: row });
	}
}
