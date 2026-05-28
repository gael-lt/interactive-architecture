import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBus {
    public readonly nodeId = 'commandBus';
    private readonly context: ExecutionContext;
    private readonly handlers = new Set<CommandHandler<object>>

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    register(handler: CommandHandler<object>) {
        this.handlers.add(handler)
    }

    async dispatch(command: Command) {
        await this.context.explain(
            this.nodeId,
            'The Command Bus routes the command to the corresponding Command Handler.',
            null,
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }
}