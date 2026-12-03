import type { CustomerName, Drink } from "./Order.ts";
import type { PlaceOrderController } from "./PlaceOrderController.ts";
import { ShopClient } from "./ShopClient.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class OrderCounter extends ShopClient {
	private readonly placeOrderController: PlaceOrderController;

	public constructor(
		placeOrderController: PlaceOrderController,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderCounter", observe);
		this.placeOrderController = placeOrderController;
	}

	public placeOrder(
		customerName: CustomerName,
		drinks: readonly Drink[],
	): Promise<ScriptResult> {
		const controller = this.placeOrderController;
		return this.request(
			controller.id,
			`place an order for ${customerName}`,
			() => controller.placeOrder(customerName, drinks),
		);
	}
}
