import type { GetPickupScreen } from "../coffee-shop-query-bus/GetPickupScreen.ts";
import { OrderQueryHandler } from "../coffee-shop-query-bus/OrderQueryHandler.ts";
import type { CustomerName } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Query } from "../query-bus/Query.ts";
import type { ReadModelTable } from "./ReadModelTable.ts";

export class GetPickupScreenHandler extends OrderQueryHandler<
	GetPickupScreen,
	ReadModelTable<CustomerName>
> {
	public constructor(
		table: ReadModelTable<CustomerName>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetPickupScreenHandler", table, observe);
	}

	public shouldHandle(query: Query): query is GetPickupScreen {
		return query.type === "GetPickupScreen";
	}

	public async handle(): Promise<ScriptResult> {
		this.receive("I need the names to show");
		this.ask(this.source, `for the names in the ${this.source.name} table`);
		const customerNames = await this.source.list();
		this.accept("these are the names to show, so I can return them");
		return this.reply({ kind: "pickup-screen", customerNames });
	}
}
