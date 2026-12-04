import type { MarkReady } from "../coffee-shop-command-bus/MarkReady.ts";
import { OrderCommandHandler } from "../coffee-shop-command-bus/OrderCommandHandler.ts";
import type { OrderRepository } from "../coffee-shop-repository/OrderRepository.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import { toOrderResultWithEvents } from "./toOrderResultWithEvents.ts";

export class MarkReadyHandler extends OrderCommandHandler<MarkReady> {
	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyHandler", orders, observe);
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
		return toOrderResultWithEvents(decision.order);
	}
}
