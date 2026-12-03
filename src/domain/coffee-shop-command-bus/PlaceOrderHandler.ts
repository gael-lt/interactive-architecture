import { ORDER_COMPONENT, Order } from "../coffee-shop-domain-model/Order.ts";
import type { OrderRepository } from "../coffee-shop-repository/OrderRepository.ts";
import { toOrderResult } from "../coffee-shop-repository/toOrderResult.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import { OrderCommandHandler } from "./OrderCommandHandler.ts";
import type { PlaceOrder } from "./PlaceOrder.ts";

export class PlaceOrderHandler extends OrderCommandHandler<PlaceOrder> {
	private readonly observeOrder: CoffeeShopFactObserver;

	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PlaceOrderHandler", orders, observe);
		this.observeOrder = observe;
	}

	public shouldHandle(command: Command): command is PlaceOrder {
		return command.type === "PlaceOrder";
	}

	public async handle({
		customerName,
		drinks,
	}: PlaceOrder): Promise<ScriptResult> {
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
		return toOrderResult(order);
	}
}
