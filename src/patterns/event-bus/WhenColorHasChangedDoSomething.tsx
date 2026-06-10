import type {ReactNode} from "react";
import {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ColorHasChanged} from "./ColorHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class WhenColorHasChangedDoSomething extends ArchitectureComponent implements EventHandler<ColorHasChanged> {
    public componentName = () => WhenColorHasChangedDoSomething.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(event: ColorHasChanged): boolean {
        return event instanceof ColorHasChanged
    }

    public async handle(event: ColorHasChanged): Promise<void> {
        await this.explain(
            this.getTooltip(event),
            this.getDetailedExplanation(event),
            true,
        );
        console.log(event)
    }

    private getTooltip(event: Event): ReactNode {
        return <>The <span className={patternsStyles.eventHandler}>subscriber</span> reacts to the <span className={patternsStyles.event}>{event.constructor.name}</span> event.</>;
    }

    private getDetailedExplanation(event: ColorHasChanged) {
        return <>
            <p>
                <span className={patternsStyles.eventHandler}>{this.constructor.name}</span> receives the <span className={patternsStyles.event}>{event.constructor.name}</span> event and reacts to it —
                the place where the side effect actually happens.
            </p>
            <p>
                It may update a read model, trigger another process, or send a notification,
                depending on the chosen implementation.
            </p>
        </>
    }
}
