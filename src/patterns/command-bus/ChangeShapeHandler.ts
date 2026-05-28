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
            'The Command Handler handle the command.',
            null,
            true,
        );
        console.log(command)
    }
}