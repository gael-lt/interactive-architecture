import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ItemEntity } from "./Database.ts";
import type { ReadItemController } from "./ReadItemController.ts";
import type {
	TransactionScriptFact,
	TransactionScriptFactObserver,
} from "./types.ts";

export class ReadItemClient extends ObservedComponent<TransactionScriptFact> {
	private readonly controller: ReadItemController;

	public constructor(
		controller: ReadItemController,
		observe: TransactionScriptFactObserver = () => {},
	) {
		super("read-item-client", observe);
		this.controller = controller;
	}

	public async getItem(id: ItemId): Promise<ItemEntity | undefined> {
		this.emit({ kind: "ReadRequested", id });
		const result = await this.controller.getItem(id);
		this.emit({ kind: "ReadCompleted", id, item: result });
		return result;
	}
}
