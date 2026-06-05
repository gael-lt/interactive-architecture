import type {EventHandler} from "./EventHandler.ts";
import {Event} from "./Event.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

export class EventBus {
    public readonly nodeId = 'EventBus';
    private readonly context: ExecutionContext;
    private readonly handlers = new Set<EventHandler<object>>

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    register(handler: EventHandler<object>) {
        this.handlers.add(handler)
    }

    async dispatch(event: Event) {
        await this.context.explain(
            this.nodeId,
            this.getTooltip(event),
            this.getDetailedExplanation(event),
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(event)) {
                await handler.handle(event)
            }
        }
    }

    private getTooltip(event: Event) {
        return `${event}`;
    }

    private getDetailedExplanation(event: Event) {
        return `${event}`;
    }
}
