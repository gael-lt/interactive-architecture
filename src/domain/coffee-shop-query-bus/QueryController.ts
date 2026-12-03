import { ScriptController } from "../coffee-shop-transaction-script/ScriptController.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import type { Query } from "../query-bus/Query.ts";
import type { QueryBus } from "../query-bus/QueryBus.ts";

export abstract class QueryController extends ScriptController {
	private readonly queryBus: QueryBus<ScriptResult>;

	protected constructor(
		id: string,
		queryBus: QueryBus<ScriptResult>,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.queryBus = queryBus;
	}

	protected async dispatch(query: Query<ScriptResult>): Promise<ScriptResult> {
		this.receive(`I need to turn it into a ${query.type} query`);
		this.emit({ kind: "QueryDispatched", query });
		const result = await this.queryBus.dispatch(query);
		this.emit({ kind: "QueryResultReceived", query, result });
		return this.reply(result);
	}
}
