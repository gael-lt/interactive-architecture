import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import { ScriptController } from "../coffee-shop-transaction-script/ScriptController.ts";
import type { CoffeeShopFactObserver } from "../coffee-shop-transaction-script/types.ts";

export abstract class OrderController extends ScriptController {
	protected readonly database: OrderDatabase;
	protected readonly observeOrder: CoffeeShopFactObserver;

	protected constructor(
		id: string,
		database: OrderDatabase,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.database = database;
		this.observeOrder = observe;
	}

	protected map(mapping: string): void {
		this.emit({ kind: "OrderMapped", mapperId: this.id, mapping });
	}
}
