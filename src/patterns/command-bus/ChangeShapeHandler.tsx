import type {ReactNode} from "react";
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class ChangeShapeHandler extends ArchitectureComponent implements CommandHandler<ChangeShape> {
    public componentName = () => ChangeShapeHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    public async handle(command: ChangeShape): Promise<void> {
        await this.explain(
            this.getTooltip(command),
            this.getDetailedExplanation(command),
            true,
        );
        console.log(command)
    }

    private getTooltip(command: ChangeShape): ReactNode {
        return <>The <span className={patternsStyles.commandHandler}>Command Handler</span> handles the <span className={patternsStyles.command}>{command.constructor.name}</span> command.</>;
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
