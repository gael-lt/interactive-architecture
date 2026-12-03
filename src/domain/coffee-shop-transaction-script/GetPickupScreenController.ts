import type { OrderDatabase } from "./OrderDatabase.ts";
import { ScriptController } from "./ScriptController.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class GetPickupScreenController extends ScriptController {
	private readonly database: OrderDatabase;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetPickupScreenController", observe);
		this.database = database;
	}

	public async getPickupScreen(): Promise<ScriptResult> {
		this.receive("I need to know which orders are ready");
		this.ask(this.database, "for the ready orders");
		const readyOrders = await this.database.findOrdersByStatus("ready");
		this.accept("the screen only needs names, so I keep the customer names");
		return this.reply({
			kind: "pickup-screen",
			customerNames: readyOrders.map((order) => order.customerName),
		});
	}
}
