import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Command } from "./Command.ts";
import type { CommandHandler } from "./CommandHandler.ts";
import type { CommandBusFact, CommandBusFactObserver } from "./types.ts";

export class CommandBus extends ObservedComponent<CommandBusFact> {
	private readonly handlers = new Set<CommandHandler>();

	public constructor(observe: CommandBusFactObserver = () => {}) {
		super("command-bus", observe);
	}

	public register(handler: CommandHandler): void {
		this.handlers.add(handler);
	}

	public async dispatch(command: Command): Promise<void> {
		this.emit({ kind: "CommandReceived", command });
		const matchingHandlers = [...this.handlers].filter((handler) =>
			handler.shouldHandle(command),
		);

		if (matchingHandlers.length === 0) {
			throw new Error(`No handler found for command ${command.type}`);
		}
		if (matchingHandlers.length > 1) {
			throw new Error(`Multiple handlers found for command ${command.type}`);
		}

		const handler = matchingHandlers[0];
		if (!handler) {
			throw new Error(`No handler found for command ${command.type}`);
		}

		this.emit({
			kind: "HandlerSelected",
			command,
			handlerId: handler.handlerId,
		});
		this.emit({ kind: "CommandRouted", command, handlerId: handler.handlerId });
		await handler.handle(command);
		this.emit({
			kind: "CommandHandled",
			command,
			handlerId: handler.handlerId,
		});
		this.emit({ kind: "CommandConfirmed", command });
	}
}
