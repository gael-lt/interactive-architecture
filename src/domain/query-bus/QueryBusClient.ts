import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";
import type { QueryBus } from "./QueryBus.ts";
import type { QueryBusFact, QueryBusFactObserver } from "./types.ts";

export class QueryBusClient extends ObservedComponent<QueryBusFact> {
	private readonly queryBus: QueryBus;

	public constructor(
		queryBus: QueryBus,
		observe: QueryBusFactObserver = () => {},
	) {
		super("query-bus-client", observe);
		this.queryBus = queryBus;
	}

	public async ask<ResultType>(query: Query<ResultType>): Promise<ResultType> {
		this.emit({ kind: "QueryDispatched", query });
		const result = await this.queryBus.dispatch(query);
		this.emit({ kind: "QueryResultReceived", query, result });
		return result;
	}
}
