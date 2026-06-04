import {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {ColorHasChanged} from "./ColorHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

export class WhenColorHasChangedDoSomething implements EventHandler<ColorHasChanged> {
    public readonly nodeId = 'WhenColorHasChangedDoSomething';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(event: ColorHasChanged): boolean {
        return event instanceof ColorHasChanged
    }

    public async handle(event: ColorHasChanged): Promise<void> {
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
