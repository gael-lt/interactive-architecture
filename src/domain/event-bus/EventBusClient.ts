import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Event } from "./Event.ts";
import type { EventBus } from "./EventBus.ts";
import type { EventBusFact, EventBusFactObserver } from "./types.ts";

export class EventBusClient extends ObservedComponent<EventBusFact> {
	private readonly eventBus: EventBus;

	public constructor(
		eventBus: EventBus,
		observe: EventBusFactObserver = () => {},
	) {
		super("event-bus-client", observe);
		this.eventBus = eventBus;
	}

	public async publish(event: Event): Promise<void> {
		this.emit({ kind: "EventPublished", event });
		await this.eventBus.dispatch(event);
		this.emit({ kind: "PublicationCompleted", event });
	}
}
