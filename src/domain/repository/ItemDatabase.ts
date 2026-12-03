import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type {
	ItemRow,
	RepositoryFact,
	RepositoryFactObserver,
} from "./types.ts";

export class ItemDatabase extends ObservedComponent<RepositoryFact> {
	private readonly rows: Map<ItemId, ItemRow>;

	public constructor(
		seedRows: readonly ItemRow[] = [],
		observe: RepositoryFactObserver = () => {},
	) {
		super("ItemDatabase", observe);
		this.rows = new Map(seedRows.map((row) => [row.id, row]));
	}

	public findRow(id: ItemId): Promise<ItemRow | undefined> {
		const row = this.rows.get(id);
		this.emit({ kind: "RowRead", id, row });
		return Promise.resolve(row);
	}

	public saveRow(row: ItemRow): Promise<void> {
		this.rows.set(row.id, row);
		this.emit({ kind: "RowSaved", row });
		return Promise.resolve();
	}

	public captureRows(): readonly ItemRow[] {
		return [...this.rows.values()];
	}
}
