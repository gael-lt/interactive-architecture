import {Event} from "./Event.ts";
import {EventBus} from "./EventBus.tsx";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ColorHasChanged} from "./ColorHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class EventBusClient {
    public readonly nodeId = 'EventBusClient';
    private readonly context: ExecutionContext;
    private readonly eventBus: EventBus;

    constructor(context: ExecutionContext, eventBus: EventBus) {
        this.eventBus = eventBus;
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
        return `The publisher emits a ${event.constructor.name} event.`;
    }

    private getDetailedExplanation(event: Event) {
        return <>
            <p>
                The <span className={patternsStyles.publisher}>publisher</span> emits a <span className={patternsStyles.event}>{event.constructor.name}</span> event carrying the
                item id and the change that occurred, then hands it to the <span className={patternsStyles.eventBus}>Event Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.publisher}>publisher</span> never knows which <span className={patternsStyles.subscriber}>subscribers</span> will react, or even whether any will. It only
                knows how to describe what happened as an <span className={patternsStyles.event}>event</span> object.
            </p>
        </>
    }
}
