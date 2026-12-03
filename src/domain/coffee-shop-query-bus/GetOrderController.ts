import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { QueryBus } from "../query-bus/QueryBus.ts";
import { GetOrder } from "./GetOrder.ts";
import { QueryController } from "./QueryController.ts";

export class GetOrderController extends QueryController {
	public constructor(
		queryBus: QueryBus<ScriptResult>,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("GetOrderController", queryBus, observe);
	}

	public getOrder(id: OrderId): Promise<ScriptResult> {
		return this.dispatch(new GetOrder(id));
	}
}
