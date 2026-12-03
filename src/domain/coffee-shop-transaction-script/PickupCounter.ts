import type { GetOrderController } from "./GetOrderController.ts";
import type { OrderId } from "./Order.ts";
import type { PickUpController } from "./PickUpController.ts";
import { ShopClient } from "./ShopClient.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

type PickUp = Pick<PickUpController, "id" | "pickUp">;
type GetOrder = Pick<GetOrderController, "id" | "getOrder">;

export class PickupCounter extends ShopClient {
	private readonly pickUpController: PickUp;
	private readonly getOrderController: GetOrder;

	public constructor(
		pickUpController: PickUp,
		getOrderController: GetOrder,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PickupCounter", observe);
		this.pickUpController = pickUpController;
		this.getOrderController = getOrderController;
	}

	public pickUp(id: OrderId): Promise<ScriptResult> {
		const controller = this.pickUpController;
		return this.request(controller.id, `hand over ${id}`, () =>
			controller.pickUp(id),
		);
	}

	public getOrder(id: OrderId): Promise<ScriptResult> {
		const controller = this.getOrderController;
		return this.request(controller.id, `show ${id}`, () =>
			controller.getOrder(id),
		);
	}
}
