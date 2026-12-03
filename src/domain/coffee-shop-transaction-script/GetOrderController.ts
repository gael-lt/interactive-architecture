import type { OrderId } from "./Order.ts";
import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class GetOrderController extends ScriptController {
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetOrderController", observe);
		this.database = database;
	}

	public async getOrder(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to find the order");
		this.ask(this.database, `for ${id}`);
		const order = await this.database.findOrder(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}
		this.accept(`${id} exists, so I can return it`);
		return this.reply({ kind: "order", order });
	}
}
