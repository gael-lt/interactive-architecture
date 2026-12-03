import type { OrderId, OrderRow } from "./Order.ts";
import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class PickUpController extends ScriptController {
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PickUpController", observe);
		this.database = database;
	}

	public async pickUp(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to know the order's current status");
		this.ask(this.database, `for ${id}`);
		const order = await this.database.findOrder(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}
		if (order.status !== "ready") {
			return this.reject(`${id} is ${order.status}, not ready`);
		}
		this.accept(`${id} is "ready", so it can become "picked-up"`);

		const updatedOrder: OrderRow = { ...order, status: "picked-up" };
		this.ask(this.database, `to save ${id} as "picked-up"`);
		await this.database.saveOrder(updatedOrder);
		return this.reply({ kind: "order", order: updatedOrder });
	}
}
