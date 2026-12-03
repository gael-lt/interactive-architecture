import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Query } from "../query-bus/Query.ts";
import type { GetOrder } from "./GetOrder.ts";
import { OrderQueryHandler } from "./OrderQueryHandler.ts";

export class GetOrderHandler extends OrderQueryHandler<GetOrder> {
	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetOrderHandler", database, observe);
	}

	public shouldHandle(query: Query): query is GetOrder {
		return query.type === "GetOrder";
	}

	public async handle({ orderId }: GetOrder): Promise<ScriptResult> {
		this.receive("I need to find the order");
		this.ask(this.database, `for ${orderId}`);
		const order = await this.database.findOrder(orderId);
		if (!order) {
			return this.reject(`${orderId} does not exist`);
		}
		this.accept(`${orderId} exists, so I can return it`);
		return this.reply({ kind: "order", order });
	}
}
