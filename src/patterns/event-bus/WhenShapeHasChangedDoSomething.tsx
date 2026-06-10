import type {ReactNode} from "react";
import type {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class WhenShapeHasChangedDoSomething extends ArchitectureComponent implements EventHandler<ShapeHasChanged> {
    public componentName = () => WhenShapeHasChangedDoSomething.name;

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
            false,
        );
        console.log(event)
    }

    private getTooltip(event: Event): ReactNode {
        return <>The <span className={patternsStyles.eventHandler}>subscriber</span> reacts to the <span className={patternsStyles.event}>{event.constructor.name}</span> event.</>;
    }

    private getDetailedExplanation(event: ShapeHasChanged) {
        return <>
            <p>
                <span className={patternsStyles.eventHandler}>{this.constructor.name}</span> receives the <span className={patternsStyles.event}>{event.constructor.name}</span> event and reacts to it —
                the place where the side effect actually happens.
            </p>
            <p>
                Because the <span className={patternsStyles.event}>event</span> is broadcast, multiple <span className={patternsStyles.eventHandler}>subscribers</span> can react independently
                to the same occurrence. Each <span className={patternsStyles.eventHandler}>subscriber</span> runs in isolation and does not know about the others.
            </p>
        </>
    }
}
