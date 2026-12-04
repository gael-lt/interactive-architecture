import type { OrderRepository } from "../coffee-shop-repository/OrderRepository.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Command } from "../command-bus/Command.ts";
import {
	OrderCommandHandler,
	type OrderResultFactory,
} from "./OrderCommandHandler.ts";
import type { StartPreparing } from "./StartPreparing.ts";

export class StartPreparingHandler extends OrderCommandHandler<StartPreparing> {
	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
		toResult?: OrderResultFactory,
	) {
		super("StartPreparingHandler", orders, observe, toResult);
	}

	public shouldHandle(command: Command): command is StartPreparing {
		return command.type === "StartPreparing";
	}

	public async handle({ orderId }: StartPreparing): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.orders, `for ${orderId}`);
		const order = await this.orders.get(orderId);
		if (!order) {
			return this.reject(`${orderId} does not exist`);
		}

		this.ask(order, "to start being prepared");
		const decision = order.startPreparing();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${orderId}`);
		await this.orders.save(decision.order);
		return this.toResult(decision.order);
	}
}
