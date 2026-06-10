import type {ReactNode} from "react";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import type {EventHandler} from "./EventHandler.ts";
import {Event} from "./Event.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class EventBus extends ArchitectureComponent {
    public componentName = () => EventBus.name;
    private readonly handlers = new Set<EventHandler<object>>

    constructor(context: ExecutionContext) {
        super(context);
    }

    register(handler: EventHandler<object>) {
        this.handlers.add(handler)
    }

    async dispatch(event: Event) {
        await this.explain(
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

    private getTooltip(event: Event): ReactNode {
        return <>The <span className={patternsStyles.eventBus}>Event Bus</span> broadcasts the <span className={patternsStyles.event}>{event.constructor.name}</span> event to every matching <span className={patternsStyles.eventHandler}>subscriber</span>.</>;
    }

    private getDetailedExplanation(event: Event) {
        return <>
            <p>
                The <span className={patternsStyles.eventBus}>bus</span> broadcasts the <span className={patternsStyles.event}>{event.constructor.name}</span> event to every <span className={patternsStyles.eventHandler}>subscriber</span> whose subscription matches.
                A single <span className={patternsStyles.event}>event</span> can be delivered to zero, one, or many <span className={patternsStyles.eventHandler}>subscribers</span>.
            </p>
            <p>
                This broadcast is the whole point of the pattern: publishers
                and consumers remain fully decoupled, so new <span className={patternsStyles.eventHandler}>subscribers</span> can be
                added without the <span className={patternsStyles.client}>publisher</span> ever knowing.
            </p>
        </>
    }
}
