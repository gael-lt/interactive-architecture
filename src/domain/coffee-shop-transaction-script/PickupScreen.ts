import type { GetPickupScreenController } from "./GetPickupScreenController.ts";
import { ShopClient } from "./ShopClient.ts";
import type { CoffeeShopFactObserver, ScriptResult } from "./types.ts";

export class PickupScreen extends ShopClient {
	private readonly getPickupScreenController: GetPickupScreenController;

	public constructor(
		getPickupScreenController: GetPickupScreenController,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PickupScreen", observe);
		this.getPickupScreenController = getPickupScreenController;
	}

	public getPickupScreen(): Promise<ScriptResult> {
		const controller = this.getPickupScreenController;
		return this.request(
			controller.id,
			"list the customers whose orders are ready",
			() => controller.getPickupScreen(),
		);
	}
}
