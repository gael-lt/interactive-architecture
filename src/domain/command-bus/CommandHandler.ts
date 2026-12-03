import type { Command } from "./Command.ts";

export interface CommandHandler<
	CommandType extends Command = Command,
	Result = void,
> {
	readonly handlerId: string;

	shouldHandle(command: Command): command is CommandType;

	handle(command: CommandType): Promise<Result>;
}
