import type { ColorHasChanged } from "../event-bus/ColorHasChanged.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemsByColorReadModel } from "./ItemsByColorReadModel.ts";
import type { ProjectionFact, ProjectionFactObserver } from "./types.ts";

export class ItemsByColorProjection extends ObservedComponent<ProjectionFact> {
	private readonly readModel: ItemsByColorReadModel;

	public constructor(
		readModel: ItemsByColorReadModel,
		observe: ProjectionFactObserver = () => {},
	) {
		super("ItemsByColorProjection", observe);
		this.readModel = readModel;
	}

	public async apply(event: ColorHasChanged): Promise<void> {
		this.emit({ kind: "EventReceived", event });
		this.emit({ kind: "EventTranslated", event });
		this.emit({ kind: "ChangeRequested", event });
		await this.readModel.moveItem(event);
		this.emit({ kind: "EventProjected", event });
	}
}
