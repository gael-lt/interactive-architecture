import type { CustomerNotifier } from "../coffee-shop-transaction-script/CustomerNotifier.ts";
import type {
	CoffeeShopFact,
	CoffeeShopFactObserver,
} from "../coffee-shop-transaction-script/types.ts";
import type { Event } from "../event-bus/Event.ts";
import type { EventHandler } from "../event-bus/EventHandler.ts";
import { ObservedComponent } from "../shared/ObservedComponent.ts";
import type { OrderMarkedReady } from "./OrderMarkedReady.ts";

export class NotifyCustomerWhenOrderIsReady
	extends ObservedComponent<CoffeeShopFact>
	implements EventHandler<OrderMarkedReady>
{
	public readonly subscriberId: string;
	private readonly notifier: CustomerNotifier;

	public constructor(
		notifier: CustomerNotifier,
		observe: CoffeeShopFactObserver = () => {},
	) {
		super("NotifyCustomerWhenOrderIsReady", observe);
		this.subscriberId = this.id;
		this.notifier = notifier;
	}

	public shouldHandle(event: Event): event is OrderMarkedReady {
		return event.type === "OrderMarkedReady";
	}

	public async handle(event: OrderMarkedReady): Promise<void> {
		const { orderId, customerName } = event;
		this.emit({
			kind: "ReactionStarted",
			event,
			subscriberId: this.subscriberId,
		});
		this.emit({
			kind: "DecisionMade",
			accepted: true,
			decision: `${orderId} is ready, so ${customerName} must know`,
		});
		this.emit({
			kind: "CollaboratorAsked",
			collaboratorId: this.notifier.id,
			request: `to tell ${customerName}`,
		});
		await this.notifier.notifyOrderReady(customerName, orderId);
	}
}
