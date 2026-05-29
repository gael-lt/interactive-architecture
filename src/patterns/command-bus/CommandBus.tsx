import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";
import {ExecutionContext} from "./ExecutionContext.ts";
import {commandBusStep} from "./CommandBusExplanations.tsx";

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
            commandBusStep.tooltip(command.constructor.name),
            commandBusStep.detailedExplanation(command.constructor.name),
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }
}
