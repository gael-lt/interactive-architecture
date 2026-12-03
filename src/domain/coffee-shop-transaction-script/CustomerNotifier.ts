import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { CustomerName, OrderId } from "./Order.ts";
import type { CoffeeShopFact, CoffeeShopFactObserver } from "./types.ts";

export class CustomerNotifier extends ObservedComponent<CoffeeShopFact> {
	public constructor(observe: CoffeeShopFactObserver = () => {}) {
		super("CustomerNotifier", observe);
	}

	public notifyOrderReady(
		customerName: CustomerName,
		orderId: OrderId,
	): Promise<void> {
		this.emit({ kind: "CustomerNotified", customerName, orderId });
		return Promise.resolve();
	}
}
