import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Command } from "./Command.ts";
import type { CommandBus } from "./CommandBus.ts";
import type { CommandBusFact, CommandBusFactObserver } from "./types.ts";

export class CommandBusClient extends ObservedComponent<CommandBusFact> {
	private readonly commandBus: CommandBus;

	public constructor(
		commandBus: CommandBus,
		observe: CommandBusFactObserver = () => {},
	) {
		super("command-bus-client", observe);
		this.commandBus = commandBus;
	}

	public async dispatch(command: Command): Promise<void> {
		this.emit({ kind: "CommandDispatched", command });
		const result = await this.commandBus.dispatch(command);
		this.emit({ kind: "ConfirmationReceived", command, result });
	}
}
