import { ORDER_COMPONENT, Order } from "../coffee-shop-domain-model/Order.ts";
import type {
	CustomerName,
	Drink,
} from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { OrderRepository } from "./OrderRepository.ts";
import { RepositoryController } from "./RepositoryController.ts";

export class PlaceOrderController extends RepositoryController {
	private readonly observeOrder: CoffeeShopFactObserver;

	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PlaceOrderController", orders, observe);
		this.observeOrder = observe;
	}

	public async placeOrder(
		customerName: CustomerName,
		drinks: readonly Drink[],
	): Promise<ScriptResult> {
		this.receive("I need a new order");
		this.ask(ORDER_COMPONENT, `to start an order for ${customerName}`);
		const decision = Order.place(
			{ orderId: this.orders.nextOrderId(), customerName, drinks },
			this.observeOrder,
		);
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		const { order } = decision;
		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${order.orderId}`);
		await this.orders.save(order);
		return this.replyWithOrder(order);
	}
}
