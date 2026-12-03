import { COLORS, type Color } from "../shared/Color.ts";
import type { ItemId } from "../shared/ItemId.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import { SHAPES, type Shape } from "../shared/Shape.ts";
import type { Database } from "./Database.ts";
import type {
	TransactionScriptFact,
	TransactionScriptFactObserver,
} from "./types.ts";

export class UpdateItemController extends ObservedComponent<TransactionScriptFact> {
	private readonly database: Database;

	public constructor(
		database: Database,
		observe: TransactionScriptFactObserver = () => {},
	) {
		super("update-item-controller", observe);
		this.database = database;
	}

	public async updateItem(
		id: ItemId,
		shape: Shape,
		color: Color,
	): Promise<void> {
		this.emit({ kind: "UpdateStarted", id, shape, color });
		this.validate(shape, color);
		this.emit({ kind: "UpdateValidated", id, shape, color });
		this.emit({ kind: "SaveRequested", id, shape, color });
		await this.database.updateItem(id, shape, color);
		this.emit({ kind: "UpdateReturned", id });
	}

	private validate(shape: Shape, color: Color): void {
		if (!SHAPES.includes(shape)) {
			throw new Error(`Invalid shape: ${String(shape)}`);
		}
		if (!COLORS.includes(color)) {
			throw new Error(`Invalid color: ${String(color)}`);
		}
	}
}
