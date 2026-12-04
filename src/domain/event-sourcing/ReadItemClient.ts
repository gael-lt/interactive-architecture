import type { Item } from "../repository/types.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import { describeMoment } from "./describeMoment.ts";
import type { EventSourcedItemRepository } from "./EventSourcedItemRepository.ts";
import type { EventSourcingFact, EventSourcingFactObserver } from "./types.ts";

export class ReadItemClient extends ObservedComponent<EventSourcingFact> {
	private readonly items: EventSourcedItemRepository;

	public constructor(
		items: EventSourcedItemRepository,
		observe: EventSourcingFactObserver = () => {},
	) {
		super("ReadItemClient", observe);
		this.items = items;
	}

	public async readItem(
		id: ItemId,
		lastPosition?: number,
	): Promise<Item | undefined> {
		this.emit({
			kind: "RequestSent",
			clientId: this.id,
			request: `for ${id}${describeMoment(lastPosition)}`,
		});
		const item = await this.items.get(id, lastPosition);
		this.emit({ kind: "ItemReceived", item });
		return item;
	}
}
