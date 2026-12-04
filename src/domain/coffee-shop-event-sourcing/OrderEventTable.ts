import type { TransactionalStore } from "../coffee-shop-bus-middleware/TransactionalStore.ts";
import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type { OrderDatabase } from "../coffee-shop-transaction-script/OrderDatabase.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";

export class OrderEventTable
	extends ObservedComponent<CoffeeShopFact>
	implements TransactionalStore<readonly OrderEvent[]>
{
	private events: readonly OrderEvent[];

	public constructor(
		database: OrderDatabase,
		seedEvents: readonly OrderEvent[] = [],
		observe: CoffeeShopFactObserver = () => {},
	) {
		super(database.id, observe);
		this.events = seedEvents;
	}

	public nextOrderId(): OrderId {
		const orderIds = new Set(this.events.map((event) => event.orderId));
		return `order-${orderIds.size + 1}`;
	}

	public findEvents(orderId: OrderId): Promise<readonly OrderEvent[]> {
		const events = this.events.filter((event) => event.orderId === orderId);
		this.emit({ kind: "EventsRead", orderId, events });
		return Promise.resolve(events);
	}

	public append(events: readonly OrderEvent[]): Promise<void> {
		this.events = [...this.events, ...events];
		this.emit({ kind: "EventsAppended", events });
		return Promise.resolve();
	}

	public startTransaction(): Promise<readonly OrderEvent[]> {
		this.emit({ kind: "TransactionStarted" });
		return Promise.resolve(this.events);
	}

	public commit(): Promise<void> {
		this.emit({ kind: "TransactionCommitted" });
		return Promise.resolve();
	}

	public rollBack(savepoint: readonly OrderEvent[]): Promise<void> {
		this.events = savepoint;
		this.emit({ kind: "TransactionRolledBack", events: savepoint });
		return Promise.resolve();
	}

	public captureEvents(): readonly OrderEvent[] {
		return this.events;
	}
}
