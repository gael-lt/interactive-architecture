import type { Command } from "../command-bus/Command.ts";

export interface CommandMiddleware<Result> {
	readonly id: string;

	handle(command: Command, next: () => Promise<Result>): Promise<Result>;
}
