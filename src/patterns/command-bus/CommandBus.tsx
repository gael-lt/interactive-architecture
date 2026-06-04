import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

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
            this.getTooltip(command),
            this.getDetailedExplanation(command),
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }


    private getTooltip(command: Command) {
        return `The Command Bus routes the ${command.constructor.name} command to the corresponding Command Handler.`;
    }

    private getDetailedExplanation(command: Command) {
        return <>
            <p>
                The <span className={patternsStyles.commandBus}>bus</span> routes the <span className={patternsStyles.command}>{command.constructor.name}</span> command to the corresponding <span className={patternsStyles.commandHandler}>handler</span>.
                Each <span className={patternsStyles.command}>command</span> can only be matched to a single <span className={patternsStyles.commandHandler}>handler</span>.
            </p>
            <p>
                This indirection is the whole point of the pattern: producers
                and consumers remain fully decoupled, so either side can evolve
                independently without affecting the other.
            </p>
        </>
    }

}
