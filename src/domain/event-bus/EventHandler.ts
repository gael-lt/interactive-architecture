import type { Event } from "./Event.ts";

export interface EventHandler<EventType extends Event = Event> {
	readonly subscriberId: string;

	shouldHandle(event: Event): event is EventType;

	handle(event: EventType): Promise<void>;
}
