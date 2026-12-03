import type { Order } from "../coffee-shop-domain-model/Order.ts";
import { ScriptController } from "../coffee-shop-transaction-script/ScriptController.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { OrderRepository } from "./OrderRepository.ts";

export abstract class RepositoryController extends ScriptController {
	protected readonly orders: OrderRepository;

	protected constructor(
		id: string,
		orders: OrderRepository,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.orders = orders;
	}

	protected replyWithOrder(order: Order): ScriptResult {
		const { orderId, customerName, drinks, status } = order;
		return this.reply({
			kind: "order",
			order: { id: orderId, customerName, drinks, status },
		});
	}
}
