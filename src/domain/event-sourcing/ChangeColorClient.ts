import { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { EventSourcedItemRepository } from "./EventSourcedItemRepository.ts";
import type { EventSourcingFact, EventSourcingFactObserver } from "./types.ts";

export class ChangeColorClient extends ObservedComponent<EventSourcingFact> {
	private readonly items: EventSourcedItemRepository;

	public constructor(
		items: EventSourcedItemRepository,
		observe: EventSourcingFactObserver = () => {},
	) {
		super("ChangeColorClient", observe);
		this.items = items;
	}

	public async changeColor(id: ItemId, color: Color): Promise<void> {
		this.emit({
			kind: "RequestSent",
			clientId: this.id,
			request: `to change the color of ${id} to ${color}`,
		});
		await this.items.record(new ColorHasChanged(id, color));
		this.emit({ kind: "ChangeConfirmed", id });
	}
}
