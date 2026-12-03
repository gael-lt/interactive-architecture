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
