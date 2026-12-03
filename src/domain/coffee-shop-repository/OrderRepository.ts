import { Order } from "../coffee-shop-domain-model/Order.ts";
import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";

export class OrderRepository extends ObservedComponent<CoffeeShopFact> {
	private readonly database: OrderDatabase;
	private readonly observeOrder: CoffeeShopFactObserver;

	public constructor(
		database: OrderDatabase,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderRepository", observe);
		this.database = database;
		this.observeOrder = observe;
	}

	public nextOrderId(): OrderId {
		return this.database.nextOrderId();
	}

	public async get(id: OrderId): Promise<Order | undefined> {
		this.emit({ kind: "RepositoryCalled", need: `I need the row of ${id}` });
		this.emit({ kind: "RowRequested", request: `for the row of ${id}` });
		const row = await this.database.findOrder(id);
		if (!row) {
			this.map("skip the mapping, because no row came back");
			this.answer("I return nothing");
			return undefined;
		}

		this.map("turn the row into an Order");
		const order = new Order(
			{
				orderId: row.id,
				customerName: row.customerName,
				drinks: row.drinks,
				status: row.status,
			},
			this.observeOrder,
		);
		this.answer("I return the Order");
		return order;
	}

	public async save(order: Order): Promise<void> {
		const { orderId, customerName, drinks, status } = order;
		this.emit({ kind: "RepositoryCalled", need: `I need to store ${orderId}` });
		this.map("turn the Order into a row");
		const row = { id: orderId, customerName, drinks, status };
		this.emit({
			kind: "RowRequested",
			request: `to save ${orderId} as "${status}"`,
		});
		await this.database.saveOrder(row);
		this.answer(`${orderId} is saved. I confirm`);
	}

	private map(mapping: string): void {
		this.emit({ kind: "OrderMapped", mapperId: this.id, mapping });
	}

	private answer(answer: string): void {
		this.emit({ kind: "RepositoryAnswered", answer });
	}
}
