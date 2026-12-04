import type { Item } from "../repository/types.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import { describeMoment } from "./describeMoment.ts";
import type { ItemEventStore } from "./ItemEventStore.ts";
import { replayItem } from "./replayItem.ts";
import type {
	EventSourcingFact,
	EventSourcingFactObserver,
	ItemEvent,
} from "./types.ts";

export class EventSourcedItemRepository extends ObservedComponent<EventSourcingFact> {
	private readonly store: ItemEventStore;

	public constructor(
		store: ItemEventStore,
		observe: EventSourcingFactObserver = () => {},
	) {
		super("ItemRepository", observe);
		this.store = store;
	}

	public async record(event: ItemEvent): Promise<void> {
		this.emit({
			kind: "RequestReceived",
			need: `I need to store the change of ${event.id}`,
		});
		this.emit({ kind: "ChangeDescribed", event });
		this.emit({ kind: "StoreAsked", request: `to add ${event.type}` });
		await this.store.append(event);
		this.emit({
			kind: "ResponseReturned",
			answer: "The change is stored. I confirm",
		});
	}

	public async get(
		id: ItemId,
		lastPosition?: number,
	): Promise<Item | undefined> {
		const moment = describeMoment(lastPosition);
		this.emit({
			kind: "RequestReceived",
			need: `I need the events of ${id}${moment}`,
		});
		this.emit({
			kind: "StoreAsked",
			request: `for the events of ${id}${moment}`,
		});
		const events = await this.store.findEvents(id, lastPosition);
		const item = replayItem(events);
		this.emit({ kind: "EventsReplayed", events, item });
		this.emit({
			kind: "ResponseReturned",
			answer: item ? "I return the item" : "I return nothing",
		});
		return item;
	}
}
