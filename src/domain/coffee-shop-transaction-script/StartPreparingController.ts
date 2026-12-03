import type { OrderId, OrderRow } from "./Order.ts";
import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class StartPreparingController extends ScriptController {
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("StartPreparingController", observe);
		this.database = database;
	}

	public async startPreparing(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to know the order's current status");
		this.ask(this.database, `for ${id}`);
		const order = await this.database.findOrder(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}
		if (order.status !== "placed") {
			return this.reject(`${id} is ${order.status}, not placed`);
		}
		this.accept(`${id} is "placed", so it can become "preparing"`);

		const updatedOrder: OrderRow = { ...order, status: "preparing" };
		this.ask(this.database, `to save ${id} as "preparing"`);
		await this.database.saveOrder(updatedOrder);
		return this.reply({ kind: "order", order: updatedOrder });
	}
}
