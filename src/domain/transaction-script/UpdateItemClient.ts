import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";
import type {
	TransactionScriptFact,
	TransactionScriptFactObserver,
} from "./types.ts";
import type { UpdateItemController } from "./UpdateItemController.ts";

export class UpdateItemClient extends ObservedComponent<TransactionScriptFact> {
	private readonly controller: UpdateItemController;

	public constructor(
		controller: UpdateItemController,
		observe: TransactionScriptFactObserver = () => {},
	) {
		super("update-item-client", observe);
		this.controller = controller;
	}

	public async updateItem(
		id: ItemId,
		shape: Shape,
		color: Color,
	): Promise<void> {
		this.emit({ kind: "UpdateRequested", id, shape, color });
		await this.controller.updateItem(id, shape, color);
		this.emit({ kind: "UpdateCompleted", id });
	}
}
