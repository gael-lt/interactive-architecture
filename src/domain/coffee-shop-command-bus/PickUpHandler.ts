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
import type { PickUp } from "./PickUp.ts";

export class PickUpHandler extends OrderCommandHandler<PickUp> {
	public constructor(
		orders: OrderRepository,
		observe: CoffeeShopFactObserver = () => {},
		toResult?: OrderResultFactory,
	) {
		super("PickUpHandler", orders, observe, toResult);
	}

	public shouldHandle(command: Command): command is PickUp {
		return command.type === "PickUp";
	}

	public async handle({ orderId }: PickUp): Promise<ScriptResult> {
		this.receive("I need to load the order");
		this.ask(this.orders, `for ${orderId}`);
		const order = await this.orders.get(orderId);
		if (!order) {
			return this.reject(`${orderId} does not exist`);
		}

		this.ask(order, "to be picked up");
		const decision = order.pickUp();
		if (!decision.accepted) {
			return this.relayRefusal(decision.reason);
		}

		this.accept("Order accepted, so I save it");
		this.ask(this.orders, `to save ${orderId}`);
		await this.orders.save(decision.order);
		return this.toResult(decision.order);
	}
}
