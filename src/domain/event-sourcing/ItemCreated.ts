import { Event } from "../event-bus/Event.ts";
import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import type { Shape } from "../shared/Shape.ts";

export class ItemCreated extends Event {
	public readonly type = "ItemCreated";
	public readonly id: ItemId;
	public readonly shape: Shape;
	public readonly color: Color;

	public constructor(id: ItemId, shape: Shape, color: Color) {
		super();
		this.id = id;
		this.shape = shape;
		this.color = color;
	}
}
