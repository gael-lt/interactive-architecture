import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Event } from "./Event.ts";
import type { EventHandler } from "./EventHandler.ts";
import type { EventBusFact, EventBusFactObserver } from "./types.ts";

export class EventBus extends ObservedComponent<EventBusFact> {
	private readonly handlers = new Set<EventHandler>();

	public constructor(observe: EventBusFactObserver = () => {}) {
		super("event-bus", observe);
	}

	public register(handler: EventHandler): void {
		this.handlers.add(handler);
	}

	public async dispatch(event: Event): Promise<void> {
		this.emit({ kind: "EventReceived", event });
		const matchingHandlers = [...this.handlers].filter((handler) =>
			handler.shouldHandle(event),
		);
		const subscriberIds = matchingHandlers.map(
			(handler) => handler.subscriberId,
		);
		this.emit({ kind: "SubscribersSelected", event, subscriberIds });
		if (subscriberIds.length > 0) {
			this.emit({ kind: "EventBroadcast", event, subscriberIds });
		}

		for (const handler of matchingHandlers) {
			await handler.handle(event);
			this.emit({
				kind: "SubscriberDelivered",
				event,
				subscriberId: handler.subscriberId,
			});
		}
		this.emit({ kind: "PublicationReturned", event });
	}
}
