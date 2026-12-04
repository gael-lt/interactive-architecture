import type { OrderEvent } from "../coffee-shop-event-bus/OrderEvent.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import type { Event } from "../event-bus/Event.ts";
import type { EventHandler } from "../event-bus/EventHandler.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { ReadModelTable } from "./ReadModelTable.ts";

export abstract class OrderProjection<Value extends string>
	extends ObservedComponent<CoffeeShopFact>
	implements EventHandler<OrderEvent>
{
	public readonly subscriberId: string;
	protected readonly table: ReadModelTable<Value>;

	protected constructor(
		id: string,
		table: ReadModelTable<Value>,
		observe: CoffeeShopFactObserver,
	) {
		super(id, observe);
		this.subscriberId = id;
		this.table = table;
	}

	public abstract shouldHandle(event: Event): event is OrderEvent;

	protected abstract project(event: OrderEvent): Promise<void>;

	public handle(event: OrderEvent): Promise<void> {
		const { subscriberId } = this;
		this.emit({ kind: "ReactionStarted", event, subscriberId });
		return this.project(event);
	}

	protected decide(decision: string): void {
		this.emit({ kind: "DecisionMade", accepted: true, decision });
		this.emit({
			kind: "CollaboratorAsked",
			collaboratorId: this.table.id,
			request: `to update the ${this.table.name} table`,
		});
	}
}
