import type {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

export class WhenShapeHasChangedDoSomethingElse implements EventHandler<ShapeHasChanged> {
    public readonly nodeId = 'WhenShapeHasChangedDoSomethingElse';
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
            true,
        );
        console.log(event)
    }

    private getTooltip(event: Event) {
        return `${event}`;
    }

    private getDetailedExplanation(event: Event) {
        return `${event}`;
    }
}
