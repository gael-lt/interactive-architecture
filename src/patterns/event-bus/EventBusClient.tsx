import {Event} from "./Event.ts";
import {EventBus} from "./EventBus.tsx";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ColorHasChanged} from "./ColorHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

export class EventBusClient {
    public readonly nodeId = 'EventBusClient';
    private readonly context: ExecutionContext;
    private readonly eventBus: EventBus;

    constructor(context: ExecutionContext, commandBus: EventBus) {
        this.eventBus = commandBus;
        this.context = context;
    }

    async onShapeHasChanged(): Promise<void> {
        const shapeHasChanged = new ShapeHasChanged('item-1', 'circle');
        await this.context.explain(
            this.nodeId,
            this.getTooltip(shapeHasChanged),
            this.getDetailedExplanation(shapeHasChanged),
            false,
        );
        await this.eventBus.dispatch(shapeHasChanged);
    }

    async onColorHasChanged(): Promise<void> {
        const colorHasChanged = new ColorHasChanged('item-1', 'cyan');
        await this.context.explain(
            this.nodeId,
            this.getTooltip(colorHasChanged),
            this.getDetailedExplanation(colorHasChanged),
            false,
        );
        await this.eventBus.dispatch(colorHasChanged);
    }

    private getTooltip(event: Event) {
        return `${event}`;
    }

    private getDetailedExplanation(event: Event) {
        return `${event}`;
    }
}
