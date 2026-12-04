import { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemsByColorProjection } from "./ItemsByColorProjection.ts";
import type { ProjectionFact, ProjectionFactObserver } from "./types.ts";

export class ItemPublisher extends ObservedComponent<ProjectionFact> {
	private readonly projection: ItemsByColorProjection;

	public constructor(
		projection: ItemsByColorProjection,
		observe: ProjectionFactObserver = () => {},
	) {
		super("ItemPublisher", observe);
		this.projection = projection;
	}

	public async changeColor(id: ItemId, color: Color): Promise<void> {
		const event = new ColorHasChanged(id, color);
		this.emit({ kind: "EventPublished", event });
		await this.projection.apply(event);
		this.emit({ kind: "PublicationCompleted", event });
	}
}
