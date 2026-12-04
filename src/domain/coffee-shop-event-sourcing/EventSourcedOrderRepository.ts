import { Order } from "../coffee-shop-domain-model/Order.ts";
import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import type { Orders } from "../coffee-shop-repository/Orders.ts";
import type { OrderId } from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { OrderEventTable } from "./OrderEventTable.ts";
import { replayOrder } from "./replayOrder.ts";

export class EventSourcedOrderRepository
	extends ObservedComponent<CoffeeShopFact>
	implements Orders
{
	private readonly table: OrderEventTable;
	private readonly observeOrder: CoffeeShopFactObserver;

	public constructor(
		table: OrderEventTable,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("OrderRepository", observe);
		this.table = table;
		this.observeOrder = observe;
	}

	public nextOrderId(): OrderId {
		return this.table.nextOrderId();
	}

	public async get(id: OrderId): Promise<Order | undefined> {
		this.emit({ kind: "RepositoryCalled", need: `I need the events of ${id}` });
		this.emit({ kind: "RowRequested", request: `for the events of ${id}` });
		const events = await this.table.findEvents(id);
		const details = replayOrder(events);
		if (!details) {
			this.map("skip the replay, because no event came back");
			this.answer("I return nothing");
			return undefined;
		}

		this.map(`replay ${listTypes(events)} to rebuild the Order`);
		this.answer("I return the Order");
		return new Order(details, this.observeOrder);
	}

	public async save({ orderId, recordedEvents }: Order): Promise<void> {
		const eventTypes = listTypes(recordedEvents);
		this.emit({ kind: "RepositoryCalled", need: `I need to store ${orderId}` });
		this.map(`take what is new in the Order: ${eventTypes}`);
		this.emit({ kind: "RowRequested", request: `to add ${eventTypes}` });
		await this.table.append(recordedEvents);
		this.answer(`${orderId} is saved. I confirm`);
	}

	private map(mapping: string): void {
		this.emit({ kind: "OrderMapped", mapperId: this.id, mapping });
	}

	private answer(answer: string): void {
		this.emit({ kind: "RepositoryAnswered", answer });
	}
}

function listTypes(events: readonly OrderEvent[]): string {
	return events.map((event) => event.type).join(", ");
}
