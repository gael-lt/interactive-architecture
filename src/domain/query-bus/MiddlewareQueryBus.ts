import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { Query } from "./Query.ts";
import { QueryBus } from "./QueryBus.ts";
import type { QueryMiddleware } from "./QueryMiddleware.ts";
import type {
	QueryBusFact,
	QueryMiddlewareFact,
	QueryMiddlewareFactObserver,
} from "./types.ts";

export class MiddlewareQueryBus<Result> extends QueryBus<Result> {
	private readonly pipeline: readonly QueryMiddleware<Result>[];
	private readonly observeMiddleware: QueryMiddlewareFactObserver;

	public constructor(
		pipeline: readonly QueryMiddleware<Result>[],
		observe: DomainFactObserver<
			QueryBusFact<Result> | QueryMiddlewareFact
		> = () => {},
	) {
		super(observe);
		this.pipeline = pipeline;
		this.observeMiddleware = observe;
	}

	protected override execute(query: Query<Result>): Promise<Result> {
		const [firstMiddleware] = this.pipeline;
		if (firstMiddleware) {
			this.observeMiddleware({
				kind: "QueryPipelineStarted",
				firstMiddlewareId: firstMiddleware.id,
			});
		}
		return this.runFrom(0, query);
	}

	private runFrom(position: number, query: Query<Result>): Promise<Result> {
		const middleware = this.pipeline[position];
		if (!middleware) {
			return super.execute(query);
		}

		this.observeMiddleware({
			kind: "QueryMiddlewareCalled",
			query,
			middlewareId: middleware.id,
		});
		return middleware.handle(query, () =>
			this.runAfter(position, middleware.id, query),
		);
	}

	private async runAfter(
		position: number,
		middlewareId: string,
		query: Query<Result>,
	): Promise<Result> {
		const result = await this.runFrom(position + 1, query);
		this.observeMiddleware({ kind: "QueryMiddlewareResumed", middlewareId });
		return result;
	}
}
