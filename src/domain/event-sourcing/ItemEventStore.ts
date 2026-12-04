import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type {
	EventSourcingFact,
	EventSourcingFactObserver,
	ItemEvent,
} from "./types.ts";

export class ItemEventStore extends ObservedComponent<EventSourcingFact> {
	private events: readonly ItemEvent[];

	public constructor(
		seedEvents: readonly ItemEvent[] = [],
		observe: EventSourcingFactObserver = () => {},
	) {
		super("ItemEventStore", observe);
		this.events = seedEvents;
	}

	public append(event: ItemEvent): Promise<void> {
		this.events = [...this.events, event];
		this.emit({ kind: "EventAppended", event });
		return Promise.resolve();
	}

	public findEvents(
		id: ItemId,
		lastPosition?: number,
	): Promise<readonly ItemEvent[]> {
		const events = this.events
			.slice(0, lastPosition)
			.filter((event) => event.id === id);
		this.emit({ kind: "EventsRead", id, events });
		return Promise.resolve(events);
	}

	public captureEvents(): readonly ItemEvent[] {
		return this.events;
	}
}
