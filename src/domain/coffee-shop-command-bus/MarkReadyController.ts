import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { CommandBus } from "../command-bus/CommandBus.ts";
import { CommandController } from "./CommandController.ts";
import { MarkReady } from "./MarkReady.ts";

export class MarkReadyController extends CommandController {
	public constructor(
		commandBus: CommandBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("MarkReadyController", commandBus, observe);
	}

	public markReady(id: OrderId): Promise<ScriptResult> {
		return this.dispatch(new MarkReady(id));
	}
}
