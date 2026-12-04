import type { Command } from "../command-bus/Command.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { CommandMiddleware } from "./CommandMiddleware.ts";
import type { MiddlewareFact, MiddlewareFactObserver } from "./types.ts";

export class LoggingMiddleware<Result>
	extends ObservedComponent<MiddlewareFact<Result>>
	implements CommandMiddleware<Result>
{
	public constructor(observe: MiddlewareFactObserver<Result> = () => {}) {
		super("LoggingMiddleware", observe);
	}

	public async handle(
		command: Command,
		next: () => Promise<Result>,
	): Promise<Result> {
		this.emit({
			kind: "MiddlewareContinued",
			middlewareId: this.id,
			work: `I log that ${command.type} starts`,
			logEntry: `${command.type} started`,
		});
		const result = await next();
		this.emit({
			kind: "MiddlewareReturned",
			middlewareId: this.id,
			work: `I log that ${command.type} is finished`,
			logEntry: `${command.type} finished`,
		});
		return result;
	}
}
