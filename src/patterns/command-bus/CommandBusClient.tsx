import type {ReactNode} from "react";
import {CommandBus} from "./CommandBus.tsx";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import type {Command} from "./Command.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class CommandBusClient extends ArchitectureComponent {
    public componentName = () => CommandBusClient.name;
    private readonly commandBus: CommandBus;

    constructor(context: ExecutionContext, commandBus: CommandBus) {
        super(context);
        this.commandBus = commandBus;
    }

    async onChangeShape(): Promise<void> {
        const changeShape = new ChangeShape('item-1', 'circle');
        await this.explain(
            this.getTooltip(changeShape),
            this.getDetailedExplanation(changeShape),
            false,
        );
        await this.commandBus.dispatch(changeShape);
    }

    private getTooltip(command: Command): ReactNode {
        return <>The <span className={patternsStyles.client}>client</span> dispatches a <span className={patternsStyles.command}>{command.constructor.name}</span> command.</>;
    }

    private getDetailedExplanation(command: Command) {
        return <>
            <p>
                The <span className={patternsStyles.client}>client</span> builds a <span className={patternsStyles.command}>{command.constructor.name}</span> command carrying the
                target item id and the data to allow state mutation, then hands it to the <span className={patternsStyles.commandBus}>Command Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.client}>client</span> never knows which <span className={patternsStyles.commandHandler}>handler</span> will run. It only knows how to
                describe the intent as a <span className={patternsStyles.command}>command</span> object.
            </p>
        </>
    }

    async onChangeColor(): Promise<void> {
        const changeColor = new ChangeColor('item-1', 'teal');
        await this.explain(
            this.getTooltip(changeColor),
            this.getDetailedExplanation(changeColor),
            false,
        );
        await this.commandBus.dispatch(changeColor);
    }

}
