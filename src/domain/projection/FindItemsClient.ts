import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemsByColorReadModel } from "./ItemsByColorReadModel.ts";
import type { ProjectionFact, ProjectionFactObserver } from "./types.ts";

export class FindItemsClient extends ObservedComponent<ProjectionFact> {
	private readonly readModel: ItemsByColorReadModel;

	public constructor(
		readModel: ItemsByColorReadModel,
		observe: ProjectionFactObserver = () => {},
	) {
		super("FindItemsClient", observe);
		this.readModel = readModel;
	}

	public async findItems(color: Color): Promise<readonly ItemId[]> {
		this.emit({ kind: "ItemsRequested", color });
		const itemIds = await this.readModel.findItems(color);
		this.emit({ kind: "ItemsReceived", color, itemIds });
		return itemIds;
	}
}
