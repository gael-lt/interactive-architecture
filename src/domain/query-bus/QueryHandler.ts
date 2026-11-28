import type { Query } from "./Query.ts";

export interface QueryHandler<QueryType extends Query<ResultType>, ResultType> {
	readonly handlerId: string;

	shouldHandle(query: Query): query is QueryType;

	handle(query: QueryType): Promise<ResultType>;
}
