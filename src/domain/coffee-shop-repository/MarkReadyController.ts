import type { CustomerNotifier } from "../coffee-shop-transaction-script/CustomerNotifier.ts";
import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { OrderRepository } from "./OrderRepository.ts";
import { RepositoryController } from "./RepositoryController.ts";

export class MarkReadyController extends RepositoryController {
	private readonly notifier: CustomerNotifier;

	public constructor(
		orders: OrderRepository,
		notifier: CustomerNotifier,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyController", orders, observe);
		this.notifier = notifier;
	}

	public async markReady(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.orders, `for ${id}`);
		const order = await this.orders.get(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}

		this.ask(order, "to become ready");
		const decision = order.markReady();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${id}`);
		await this.orders.save(decision.order);
		this.ask(this.notifier, `to tell ${order.customerName}`);
		await this.notifier.notifyOrderReady(order.customerName, id);
		return this.replyWithOrder(decision.order);
	}
}
