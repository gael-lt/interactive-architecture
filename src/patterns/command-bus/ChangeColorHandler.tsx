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
            'The Command Handler handles the command.',
            <>
                <p>
                    The handler executes the command — the place where the side
                    effect actually happens.
                </p>
                <p>
                    Same shape as the shape handler: receive the command, apply
                    the effect (here a console log), and finish.
                </p>
            </>,
            true,
        );
        console.log(command)
    }
}
