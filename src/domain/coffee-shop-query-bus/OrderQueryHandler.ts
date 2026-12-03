import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFactObserver,
	ScriptResult,
} from "../coffee-shop-transaction-script/types.ts";
import { UseCase } from "../coffee-shop-transaction-script/UseCase.ts";
import type { Query } from "../query-bus/Query.ts";
import type { QueryHandler } from "../query-bus/QueryHandler.ts";

export abstract class OrderQueryHandler<QueryType extends Query<ScriptResult>>
	extends UseCase
	implements QueryHandler<QueryType, ScriptResult>
{
	public readonly handlerId: string;
	protected readonly database: OrderDatabase;

	protected constructor(
		id: string,
		database: OrderDatabase,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.handlerId = id;
		this.database = database;
	}

	public abstract shouldHandle(query: Query): query is QueryType;

	public abstract handle(query: QueryType): Promise<ScriptResult>;

	protected reply(result: ScriptResult): ScriptResult {
		return result;
	}
}
