import type {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class WhenShapeHasChangedDoSomething implements EventHandler<ShapeHasChanged> {
    public readonly nodeId = 'WhenShapeHasChangedDoSomething';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(event: ShapeHasChanged): boolean {
        return event instanceof ShapeHasChanged
    }

    public async handle(event: ShapeHasChanged): Promise<void> {
        await this.context.explain(
            this.nodeId,
            this.getTooltip(event),
            this.getDetailedExplanation(event),
            false,
        );
        console.log(event)
    }

    private getTooltip(event: Event) {
        return `The subscriber reacts to the ${event.constructor.name} event.`;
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
