import type {ReactNode} from "react";
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class ChangeColorHandler extends ArchitectureComponent implements CommandHandler<ChangeColor> {
    public componentName = () => ChangeColorHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    public async handle(command: ChangeColor): Promise<void> {
        await this.explain(
            this.getTooltip(command),
            this.getDetailedExplanation(command),
            true,
        );
        console.log(command)
    }

    private getTooltip(command: ChangeColor): ReactNode {
        return <>The <span className={patternsStyles.commandHandler}>Command Handler</span> handles the <span className={patternsStyles.command}>{command.constructor.name}</span> command.</>;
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
