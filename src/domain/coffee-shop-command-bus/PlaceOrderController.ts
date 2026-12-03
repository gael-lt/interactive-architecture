import type {
	CustomerName,
	Drink,
} from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { CommandBus } from "../command-bus/CommandBus.ts";
import { CommandController } from "./CommandController.ts";
import { PlaceOrder } from "./PlaceOrder.ts";

export class PlaceOrderController extends CommandController {
	public constructor(
		commandBus: CommandBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("PlaceOrderController", commandBus, observe);
	}

	public placeOrder(
		customerName: CustomerName,
		drinks: readonly Drink[],
	): Promise<ScriptResult> {
		return this.dispatch(new PlaceOrder(customerName, drinks));
	}
}
