import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { QueryBus } from "../query-bus/QueryBus.ts";
import { GetPickupScreen } from "./GetPickupScreen.ts";
import { QueryController } from "./QueryController.ts";

export class GetPickupScreenController extends QueryController {
	public constructor(
		queryBus: QueryBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetPickupScreenController", queryBus, observe);
	}

	public getPickupScreen(): Promise<ScriptResult> {
		return this.dispatch(new GetPickupScreen());
	}
}
