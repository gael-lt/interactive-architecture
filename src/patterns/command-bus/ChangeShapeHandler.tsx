import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {
    public readonly nodeId = 'changeShapeHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    public async handle(command: ChangeShape): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handles the command.',
            <>
                <p>
                    The handler executes the command — the place where the side
                    effect actually happens.
                </p>
                <p>
                    In production code this is where you would update an
                    aggregate, persist state, or call out to another service.
                    Here we just log the command to the console.
                </p>
            </>,
            true,
        );
        console.log(command)
    }
}
