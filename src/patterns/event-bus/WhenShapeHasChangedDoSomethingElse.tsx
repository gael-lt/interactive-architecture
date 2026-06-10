import type {ReactNode} from "react";
import type {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class WhenShapeHasChangedDoSomethingElse extends ArchitectureComponent implements EventHandler<ShapeHasChanged> {
    public componentName = () => WhenShapeHasChangedDoSomethingElse.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(event: ShapeHasChanged): boolean {
        return event instanceof ShapeHasChanged
    }

    public async handle(event: ShapeHasChanged): Promise<void> {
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

    private getDetailedExplanation(event: ShapeHasChanged) {
        return <>
            <p>
                <span className={patternsStyles.eventHandler}>{this.constructor.name}</span> also receives the <span className={patternsStyles.event}>{event.constructor.name}</span> event and reacts to it —
                this is the same broadcast reaching a different <span className={patternsStyles.eventHandler}>subscriber</span>.
            </p>
            <p>
                This demonstrates the zero-to-many nature of the pattern: the <span className={patternsStyles.client}>publisher</span> emitted
                one <span className={patternsStyles.event}>event</span>, and both <span className={patternsStyles.eventHandler}>subscribers</span> reacted independently without either knowing about the other.
            </p>
        </>
    }
}
