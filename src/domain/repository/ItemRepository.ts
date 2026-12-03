import type { Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { Shape } from "../shared/Shape.ts";
import type { ItemDatabase } from "./ItemDatabase.ts";
import type {
	Item,
	ItemRow,
	RepositoryFact,
	RepositoryFactObserver,
} from "./types.ts";

export class ItemRepository extends ObservedComponent<RepositoryFact> {
	private readonly database: ItemDatabase;

	public constructor(
		database: ItemDatabase,
		observe: RepositoryFactObserver = () => {},
	) {
		super("ItemRepository", observe);
		this.database = database;
	}

	public async get(id: ItemId): Promise<Item | undefined> {
		this.emit({ kind: "RequestReceived", need: `I need the row of ${id}` });
		this.emit({ kind: "RowRequested", request: `for the row of ${id}` });
		const row = await this.database.findRow(id);
		if (!row) {
			this.map("skip the mapping, because no row came back");
			this.answer("I return nothing");
			return undefined;
		}

		this.map(`split "${row.look}" into a color and a shape`);
		const [color, shape] = row.look.split(" ") as [Color, Shape];
		this.answer("I return the item");
		return { id, shape, color };
	}

	public async save({ id, shape, color }: Item): Promise<void> {
		this.emit({ kind: "RequestReceived", need: `I need to store ${id}` });
		const row: ItemRow = { id, look: `${color} ${shape}` };
		this.map(`join the color and the shape into "${row.look}"`);
		this.emit({ kind: "RowRequested", request: `to save the row of ${id}` });
		await this.database.saveRow(row);
		this.answer(`${id} is saved. I confirm`);
	}

	private map(mapping: string): void {
		this.emit({ kind: "ItemMapped", mapping });
	}

	private answer(answer: string): void {
		this.emit({ kind: "ResponseReturned", answer });
	}
}
