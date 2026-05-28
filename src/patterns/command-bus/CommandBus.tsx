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
            <>
                <p>
                    The bus walks its registered handlers and asks each one whether
                    it <code>shouldHandle(command)</code>. The handler that answers
                    yes receives the command through <code>handle(command)</code>.
                </p>
                <p>
                    This indirection is the whole point of the pattern: producers
                    and consumers stay decoupled. Either side can change without
                    touching the other.
                </p>
            </>,
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }
}
