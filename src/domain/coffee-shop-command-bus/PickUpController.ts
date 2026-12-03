import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { CommandBus } from "../command-bus/CommandBus.ts";
import { CommandController } from "./CommandController.ts";
import { PickUp } from "./PickUp.ts";

export class PickUpController extends CommandController {
	public constructor(
		commandBus: CommandBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PickUpController", commandBus, observe);
	}

	public pickUp(id: OrderId): Promise<ScriptResult> {
		return this.dispatch(new PickUp(id));
	}
}
