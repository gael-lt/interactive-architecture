import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeColorHandler implements CommandHandler<ChangeColor> {
    public readonly nodeId = 'changeColorHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    public async handle(command: ChangeColor): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handle the command.',
            null,
            true,
        );
        console.log(command)
    }
}