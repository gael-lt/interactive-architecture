import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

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
            this.getTooltip(command),
            this.getDetailedExplanation(command),
            true,
        );
        console.log(command)
    }

    private getTooltip(command: ChangeShape) {
        return `The Command Handler handles the ${command.constructor.name} command.`;
    }

    private getDetailedExplanation(command: ChangeShape) {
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
