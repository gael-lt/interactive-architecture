import {Command} from "./Command.ts";

export interface CommandHandler<CommandType extends Command> {

    shouldHandle(command: CommandType): boolean

    handle(command: CommandType): Promise<void>
}