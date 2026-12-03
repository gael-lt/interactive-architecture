import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";
import type { QueryMiddleware } from "./QueryMiddleware.ts";
import type {
	QueryMiddlewareFact,
	QueryMiddlewareFactObserver,
} from "./types.ts";

export class QueryLoggingMiddleware<Result>
	extends ObservedComponent<QueryMiddlewareFact>
	implements QueryMiddleware<Result>
{
	public constructor(observe: QueryMiddlewareFactObserver = () => {}) {
		super("QueryLoggingMiddleware", observe);
	}

	public async handle(
		query: Query,
		next: () => Promise<Result>,
	): Promise<Result> {
		this.emit({
			kind: "QueryMiddlewareContinued",
			middlewareId: this.id,
			work: `I log that ${query.type} is asked`,
			logEntry: `${query.type} asked`,
		});
		const result = await next();
		this.emit({
			kind: "QueryMiddlewareReturned",
			middlewareId: this.id,
			work: `I log that ${query.type} is answered`,
			logEntry: `${query.type} answered`,
		});
		return result;
	}
}
