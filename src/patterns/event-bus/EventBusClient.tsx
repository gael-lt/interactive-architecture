import type {ReactNode} from "react";
import {Event} from "./Event.ts";
import {EventBus} from "./EventBus.tsx";
import {ShapeHasChanged} from "./ShapeHasChanged.ts";
import {ColorHasChanged} from "./ColorHasChanged.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class EventBusClient extends ArchitectureComponent {
    public componentName = () => EventBusClient.name;
    private readonly eventBus: EventBus;

    constructor(context: ExecutionContext, eventBus: EventBus) {
        super(context);
        this.eventBus = eventBus;
    }

    async onShapeHasChanged(): Promise<void> {
        const shapeHasChanged = new ShapeHasChanged('item-1', 'circle');
        await this.explain(
            this.getTooltip(shapeHasChanged),
            this.getDetailedExplanation(shapeHasChanged),
            false,
        );
        await this.eventBus.dispatch(shapeHasChanged);
    }

    async onColorHasChanged(): Promise<void> {
        const colorHasChanged = new ColorHasChanged('item-1', 'teal');
        await this.explain(
            this.getTooltip(colorHasChanged),
            this.getDetailedExplanation(colorHasChanged),
            false,
        );
        await this.eventBus.dispatch(colorHasChanged);
    }

    private getTooltip(event: Event): ReactNode {
        return <>The <span className={patternsStyles.client}>publisher</span> emits a <span className={patternsStyles.event}>{event.constructor.name}</span> event.</>;
    }

    private getDetailedExplanation(event: Event) {
        return <>
            <p>
                The <span className={patternsStyles.client}>publisher</span> emits a <span className={patternsStyles.event}>{event.constructor.name}</span> event carrying the
                item id and the change that occurred, then hands it to the <span className={patternsStyles.eventBus}>Event Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.client}>publisher</span> never knows which <span className={patternsStyles.eventHandler}>subscribers</span> will react, or even whether any will. It only
                knows how to describe what happened as an <span className={patternsStyles.event}>event</span> object.
            </p>
        </>
    }
}
