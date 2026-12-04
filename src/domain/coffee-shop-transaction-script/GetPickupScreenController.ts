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
		this.receive("I need the customers whose orders are ready");
		this.ask(this.database, "for the customer names of the ready orders");
		const customerNames =
			await this.database.findCustomerNamesByStatus("ready");
		this.accept("these are the names to show, so I can return them");
		return this.reply({ kind: "pickup-screen", customerNames });
	}
}
