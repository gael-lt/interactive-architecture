import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { OrderRepository } from "./OrderRepository.ts";
import { RepositoryController } from "./RepositoryController.ts";

export class StartPreparingController extends RepositoryController {
	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("StartPreparingController", orders, observe);
	}

	public async startPreparing(id: OrderId): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.orders, `for ${id}`);
		const order = await this.orders.get(id);
		if (!order) {
			return this.reject(`${id} does not exist`);
		}

		this.ask(order, "to start being prepared");
		const decision = order.startPreparing();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${id}`);
		await this.orders.save(decision.order);
		return this.replyWithOrder(decision.order);
	}
}
