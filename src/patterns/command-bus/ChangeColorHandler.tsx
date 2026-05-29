import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";
import {handlerStep} from "./CommandBusExplanations.tsx";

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
            handlerStep.tooltip(command.constructor.name),
            handlerStep.detailedExplanation(command.constructor.name, this.constructor.name),
            true,
        );
        console.log(command)
    }
}
