import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";

export class CommandBus {
    private readonly handlers = new Set<CommandHandler<object>>

    register(handler: CommandHandler<object>) {
        this.handlers.add(handler)
    }

    dispatch(command: Command) {
        this.handlers.forEach(handler => {
            if (handler.shouldHandle(command)) {
                handler.handle(command)
            }
        })
    }
}