import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ReadModelRow } from "./ReadModelRow.ts";

export class ReadModelTable<
	Value extends string = string,
> extends ObservedComponent<CoffeeShopFact> {
	public readonly name: string;
	private readonly values: Map<OrderId, Value>;

	public constructor(
		database: OrderDatabase,
		name: string,
		seedRows: readonly ReadModelRow<Value>[] = [],
		observe: CoffeeShopFactObserver = () => {},
	) {
		super(database.id, observe);
		this.name = name;
		this.values = new Map(seedRows.map((row) => [row.id, row.value]));
	}

	public save(id: OrderId, value: Value): Promise<void> {
		this.values.set(id, value);
		return this.confirm(`save "${value}" for ${id}`);
	}

	public remove(id: OrderId): Promise<void> {
		this.values.delete(id);
		return this.confirm(`remove ${id}`);
	}

	public find(id: OrderId): Promise<Value | undefined> {
		const value = this.values.get(id);
		this.answer(value ?? "nothing");
		return Promise.resolve(value);
	}

	public list(): Promise<readonly Value[]> {
		const values = [...this.values.values()];
		this.answer(values.join(", ") || "nothing");
		return Promise.resolve(values);
	}

	public captureRows(): readonly ReadModelRow<Value>[] {
		return Array.from(this.values, ([id, value]) => ({ id, value }));
	}

	private confirm(change: string): Promise<void> {
		this.emit({
			kind: "ReadModelChanged",
			tableName: this.name,
			change,
			rows: this.captureRows(),
		});
		return Promise.resolve();
	}

	private answer(answer: string): void {
		this.emit({ kind: "ReadModelRead", tableName: this.name, answer });
	}
}
