import type { Command } from "../command-bus/Command.ts";
import { CommandBus } from "../command-bus/CommandBus.ts";
import type { CommandBusFact } from "../command-bus/types.ts";
import type { DomainFactObserver } from "../shared/ObservedComponent.ts";
import type { CommandMiddleware } from "./CommandMiddleware.ts";
import type { MiddlewareFact, MiddlewareFactObserver } from "./types.ts";

export class MiddlewareCommandBus<Result> extends CommandBus<Result> {
	private readonly pipeline: readonly CommandMiddleware<Result>[];
	private readonly observeMiddleware: MiddlewareFactObserver<Result>;

	public constructor(
		pipeline: readonly CommandMiddleware<Result>[],
		observe: DomainFactObserver<
			CommandBusFact<Result> | MiddlewareFact<Result>
		> = () => {},
	) {
		super(observe);
		this.pipeline = pipeline;
		this.observeMiddleware = observe;
	}

	protected override execute(command: Command): Promise<Result> {
		const [firstMiddleware] = this.pipeline;
		if (firstMiddleware) {
			this.observeMiddleware({
				kind: "PipelineStarted",
				firstMiddlewareId: firstMiddleware.id,
			});
		}
		return this.runFrom(0, command);
	}

	private runFrom(position: number, command: Command): Promise<Result> {
		const middleware = this.pipeline[position];
		if (!middleware) {
			return super.execute(command);
		}

		this.observeMiddleware({
			kind: "MiddlewareCalled",
			command,
			middlewareId: middleware.id,
		});
		return middleware.handle(command, () =>
			this.runAfter(position, middleware.id, command),
		);
	}

	private async runAfter(
		position: number,
		middlewareId: string,
		command: Command,
	): Promise<Result> {
		const result = await this.runFrom(position + 1, command);
		this.observeMiddleware({ kind: "MiddlewareResumed", middlewareId, result });
		return result;
	}
}
