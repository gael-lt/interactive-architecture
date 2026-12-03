import type { CustomerNotifier } from "./CustomerNotifier.ts";
import type { OrderId, OrderRow } from "./Order.ts";
import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class MarkReadyController extends ScriptController {
	private readonly database: OrderDatabase;
	private readonly notifier: CustomerNotifier;

	public constructor(
		database: OrderDatabase,
		notifier: CustomerNotifier,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyController", observe);
		this.database = database;
		this.notifier = notifier;
	}

	public async markReady(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to know the order's current status");
		this.ask(this.database, `for ${id}`);
		const order = await this.database.findOrder(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}
		if (order.status !== "preparing") {
			return this.reject(`${id} is ${order.status}, not preparing`);
		}
		this.accept(`${id} is "preparing", so it can become "ready"`);

		const updatedOrder: OrderRow = { ...order, status: "ready" };
		this.ask(this.database, `to save ${id} as "ready"`);
		await this.database.saveOrder(updatedOrder);
		this.ask(this.notifier, `to tell ${order.customerName}`);
		await this.notifier.notifyOrderReady(order.customerName, id);
		return this.reply({ kind: "order", order: updatedOrder });
	}
}
