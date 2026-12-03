import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Database, ItemEntity } from "./Database.ts";
import type {
	TransactionScriptFact,
	TransactionScriptFactObserver,
} from "./types.ts";

export class ReadItemController extends ObservedComponent<TransactionScriptFact> {
	private readonly database: Database;

	public constructor(
		database: Database,
		observe: TransactionScriptFactObserver = () => {},
	) {
		super("read-item-controller", observe);
		this.database = database;
	}

	public async getItem(id: ItemId): Promise<ItemEntity | undefined> {
		this.emit({ kind: "ReadStarted", id });
		this.emit({ kind: "ItemRequested", id });
		const item = await this.database.getItem(id);
		const found = item !== undefined;
		this.emit({ kind: "ItemChecked", id, found });
		this.emit({ kind: "ReadReturned", id, found });
		return item;
	}
}
