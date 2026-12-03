import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { CommandBus } from "../command-bus/CommandBus.ts";
import { CommandController } from "./CommandController.ts";
import { StartPreparing } from "./StartPreparing.ts";

export class StartPreparingController extends CommandController {
	public constructor(
		commandBus: CommandBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("StartPreparingController", commandBus, observe);
	}

	public startPreparing(id: OrderId): Promise<ScriptResult> {
		return this.dispatch(new StartPreparing(id));
	}
}
