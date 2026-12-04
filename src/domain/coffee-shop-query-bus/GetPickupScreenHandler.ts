import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Query } from "../query-bus/Query.ts";
import type { GetPickupScreen } from "./GetPickupScreen.ts";
import { OrderQueryHandler } from "./OrderQueryHandler.ts";

export class GetPickupScreenHandler extends OrderQueryHandler<GetPickupScreen> {
	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetPickupScreenHandler", database, observe);
	}

	public shouldHandle(query: Query): query is GetPickupScreen {
		return query.type === "GetPickupScreen";
	}

	public async handle(): Promise<ScriptResult> {
		this.receive("I need the customers whose orders are ready");
		this.ask(this.source, "for the customer names of the ready orders");
		const customerNames = await this.source.findCustomerNamesByStatus("ready");
		this.accept("these are the names to show, so I can return them");
		return this.reply({ kind: "pickup-screen", customerNames });
	}
}
