import type {
	OrderEvent,
	OrderEventDetails,
} from "../coffee-shop-event-bus/OrderEvent.ts";
import { OrderMarkedReady } from "../coffee-shop-event-bus/OrderMarkedReady.ts";
import { OrderPickedUp } from "../coffee-shop-event-bus/OrderPickedUp.ts";
import { OrderPlaced } from "../coffee-shop-event-bus/OrderPlaced.ts";
import { PreparationStarted } from "../coffee-shop-event-bus/PreparationStarted.ts";
import type {
	CustomerName,
	Drink,
	OrderId,
	OrderStatus,
} from "../coffee-shop-transaction-script/Order.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";

export const ORDER_COMPONENT = { id: "Order" } as const;

export interface OrderDetails {
	readonly orderId: OrderId;
	readonly customerName: CustomerName;
	readonly drinks: readonly Drink[];
	readonly status: OrderStatus;
}

type OrderEventType = new (details: OrderEventDetails) => OrderEvent;

export type OrderDecision =
	| { readonly accepted: true; readonly order: Order }
	| { readonly accepted: false; readonly reason: string };

export class Order extends ObservedComponent<CoffeeShopFact> {
	public readonly orderId: OrderId;
	public readonly customerName: CustomerName;
	public readonly drinks: readonly Drink[];
	public readonly status: OrderStatus;
	public readonly recordedEvents: readonly OrderEvent[];
	private readonly observeOrder: CoffeeShopFactObserver;

	public constructor(
		details: OrderDetails,
		observe: CoffeeShopFactObserver = () => {},
		recordedEvents: readonly OrderEvent[] = [],
	) {
		super(ORDER_COMPONENT.id, observe);
		this.orderId = details.orderId;
		this.customerName = details.customerName;
		this.drinks = details.drinks;
		this.status = details.status;
		this.recordedEvents = recordedEvents;
		this.observeOrder = observe;
	}

	public static place(
		details: Omit<OrderDetails, "status">,
		observe: CoffeeShopFactObserver = () => {},
	): OrderDecision {
		const order = new Order({ ...details, status: "placed" }, observe);
		if (order.drinks.length === 0) {
			return order.refuse("an order needs at least one drink");
		}
		return order.accept(
			order.become("placed", OrderPlaced),
			"I have at least one drink, so I am valid",
		);
	}

	public startPreparing(): OrderDecision {
		return this.advance("placed", "preparing", PreparationStarted);
	}

	public markReady(): OrderDecision {
		return this.advance("preparing", "ready", OrderMarkedReady);
	}

	public pickUp(): OrderDecision {
		return this.advance("ready", "picked-up", OrderPickedUp);
	}

	private advance(
		requiredStatus: OrderStatus,
		nextStatus: OrderStatus,
		EventType: OrderEventType,
	): OrderDecision {
		if (this.status !== requiredStatus) {
			return this.refuse(
				`${this.orderId} is ${this.status}, not ${requiredStatus}`,
			);
		}
		return this.accept(
			this.become(nextStatus, EventType),
			`I am "${requiredStatus}", so I can become "${nextStatus}"`,
		);
	}

	private become(status: OrderStatus, EventType: OrderEventType): Order {
		const { orderId, customerName, drinks } = this;
		return new Order(
			{ orderId, customerName, drinks, status },
			this.observeOrder,
			[...this.recordedEvents, new EventType(this)],
		);
	}

	private accept(order: Order, decision: string): OrderDecision {
		this.emit({
			kind: "OrderDecided",
			accepted: true,
			decision,
			events: order.recordedEvents,
		});
		return { accepted: true, order };
	}

	private refuse(reason: string): OrderDecision {
		const decision = `${reason}, so I refuse`;
		this.emit({ kind: "OrderDecided", accepted: false, decision });
		return { accepted: false, reason };
	}
}
