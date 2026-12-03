import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";
import type { QueryHandler } from "./QueryHandler.ts";
import type { QueryBusFact, QueryBusFactObserver } from "./types.ts";

export class QueryBus<Result = unknown> extends ObservedComponent<
	QueryBusFact<Result>
> {
	private readonly handlers = new Set<QueryHandler<Query<Result>, Result>>();

	public constructor(observe: QueryBusFactObserver<Result> = () => {}) {
		super("query-bus", observe);
	}

	public register(handler: QueryHandler<Query<Result>, Result>): void {
		this.handlers.add(handler);
	}

	public async dispatch<ResultType extends Result>(
		query: Query<ResultType>,
	): Promise<ResultType> {
		this.emit({ kind: "QueryReceived", query });
		const result = await this.execute(query);
		this.emit({ kind: "QueryResultReturned", query, result });
		return result as ResultType;
	}

	protected async execute(query: Query<Result>): Promise<Result> {
		const matchingHandlers = [...this.handlers].filter((handler) =>
			handler.shouldHandle(query),
		);

		if (matchingHandlers.length === 0) {
			throw new Error(`No handler found for query ${query.type}`);
		}
		if (matchingHandlers.length > 1) {
			throw new Error(`Multiple handlers found for query ${query.type}`);
		}

		const handler = matchingHandlers[0];
		if (!handler) {
			throw new Error(`No handler found for query ${query.type}`);
		}

		this.emit({ kind: "HandlerSelected", query, handlerId: handler.handlerId });
		this.emit({ kind: "QueryRouted", query, handlerId: handler.handlerId });
		const result = await handler.handle(query);
		this.emit({
			kind: "QueryAnswered",
			query,
			handlerId: handler.handlerId,
			result,
		});
		return result;
	}
}
