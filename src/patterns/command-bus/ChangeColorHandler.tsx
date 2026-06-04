import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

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
            this.getTooltip(command),
            this.getDetailedExplanation(command),
            true,
        );
        console.log(command)
    }

    private getTooltip(command: ChangeColor) {
        return `The Command Handler handles the ${command.constructor.name} command.`;
    }

    private getDetailedExplanation(command: ChangeColor) {
        return <>
                <p>
                    The <span className={patternsStyles.commandHandler}>{this.constructor.name}</span> executes the <span className={patternsStyles.command}>{command.constructor.name}</span> command — the place where the side
                    effect actually happens.
                </p>
                <p>
                    It may either complete silently or return a value, depending on the chosen implementation.
                </p>
            </>
    }
}
