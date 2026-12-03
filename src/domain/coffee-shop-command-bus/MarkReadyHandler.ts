import type { OrderRepository } from "../coffee-shop-repository/OrderRepository.ts";
import { toOrderResult } from "../coffee-shop-repository/toOrderResult.ts";
import type { CustomerNotifier } from "../coffee-shop-transaction-script/CustomerNotifier.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import type { MarkReady } from "./MarkReady.ts";
import { OrderCommandHandler } from "./OrderCommandHandler.ts";

export class MarkReadyHandler extends OrderCommandHandler<MarkReady> {
	private readonly notifier: CustomerNotifier;

	public constructor(
		orders: OrderRepository,
		notifier: CustomerNotifier,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyHandler", orders, observe);
		this.notifier = notifier;
	}

	public shouldHandle(command: Command): command is MarkReady {
		return command.type === "MarkReady";
	}

	public async handle({ orderId }: MarkReady): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.orders, `for ${orderId}`);
		const order = await this.orders.get(orderId);
		if (!order) {
			return this.reject(`${orderId} does not exist`);
		}

		this.ask(order, "to become ready");
		const decision = order.markReady();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${orderId}`);
		await this.orders.save(decision.order);
		this.ask(this.notifier, `to tell ${order.customerName}`);
		await this.notifier.notifyOrderReady(order.customerName, orderId);
		return toOrderResult(decision.order);
	}
}
