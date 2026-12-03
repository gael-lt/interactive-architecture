import type { CustomerNotifier } from "../coffee-shop-transaction-script/CustomerNotifier.ts";
import type {
	OrderId,
	OrderRow,
} from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import { Order } from "./Order.ts";
import { OrderController } from "./OrderController.ts";

export class MarkReadyController extends OrderController {
	private readonly notifier: CustomerNotifier;

	public constructor(
		database: OrderDatabase,
		notifier: CustomerNotifier,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyController", database, observe);
		this.notifier = notifier;
	}

	public async markReady(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.database, `for ${id}`);
		const row = await this.database.findOrder(id);
		if (!row) {
			return this.reject(`${id} does not exist`);
		}

		this.map("turn the row into an Order");
		const order = new Order(
			{
				orderId: row.id,
				customerName: row.customerName,
				drinks: row.drinks,
				status: row.status,
			},
			this.observeOrder,
		);
		this.ask(order, "to become ready");
		const decision = order.markReady();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		const updatedOrder = decision.order;
		this.map("turn the Order back into a row");
		const updatedRow: OrderRow = {
			id: updatedOrder.orderId,
			customerName: updatedOrder.customerName,
			drinks: updatedOrder.drinks,
			status: updatedOrder.status,
		};
		this.ask(this.database, `to save ${id} as "${updatedRow.status}"`);
		await this.database.saveOrder(updatedRow);
		this.ask(this.notifier, `to tell ${updatedRow.customerName}`);
		await this.notifier.notifyOrderReady(updatedRow.customerName, id);
		return this.reply({ kind: "order", order: updatedRow });
	}
}
