import type { GetOrder } from "../coffee-shop-query-bus/GetOrder.ts";
import { OrderQueryHandler } from "../coffee-shop-query-bus/OrderQueryHandler.ts";
import type { OrderStatus } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Query } from "../query-bus/Query.ts";
import type { ReadModelTable } from "./ReadModelTable.ts";

export class GetOrderHandler extends OrderQueryHandler<
	GetOrder,
	ReadModelTable<OrderStatus>
> {
	public constructor(
		table: ReadModelTable<OrderStatus>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetOrderHandler", table, observe);
	}

	public shouldHandle(query: Query): query is GetOrder {
		return query.type === "GetOrder";
	}

	public async handle({ orderId }: GetOrder): Promise<ScriptResult> {
		this.receive("I need to find the status of the order");
		this.ask(this.source, `for ${orderId} in the ${this.source.name} table`);
		const status = await this.source.find(orderId);
		if (!status) {
			return this.reject(`${orderId} does not exist`);
		}
		this.accept(`${orderId} exists, so I can return its status`);
		return this.reply({ kind: "order-status", orderId, status });
	}
}
